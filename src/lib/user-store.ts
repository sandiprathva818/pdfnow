import { hashPassword, verifyPasswordHash } from './auth';

export interface StoredUser {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
}

const registeredUsers = new Map<string, StoredUser>();

// Track failed login attempts per IP to prevent brute force
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < MAX_ATTEMPTS;
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export async function authenticateCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ name: string; email: string; role: 'admin' | 'user' } | null> {
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput;

  if (!email || !password) return null;

  // 1. Check server-only configured admin/demo credentials
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pdfnow.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  if (email === adminEmail && password === adminPassword) {
    return { name: 'Admin', email: adminEmail, role: 'admin' };
  }

  const demoUserEmail = (process.env.USER_EMAIL || 'user@pdfnow.com').toLowerCase();
  const demoUserPassword = process.env.USER_PASSWORD || 'user123';
  if (email === demoUserEmail && password === demoUserPassword) {
    return { name: 'User', email: demoUserEmail, role: 'user' };
  }

  // 2. Check registered users
  const user = registeredUsers.get(email);
  if (!user) return null;

  const valid = await verifyPasswordHash(password, user.passwordHash);
  if (!valid) return null;

  return { name: user.name, email: user.email, role: user.role };
}

export async function registerNewUser(
  nameInput: string,
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; user: { name: string; email: string; role: 'user' } } | { ok: false; error: string }> {
  const name = nameInput.trim();
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput;

  if (!name || name.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pdfnow.com').toLowerCase();
  const demoUserEmail = (process.env.USER_EMAIL || 'user@pdfnow.com').toLowerCase();
  if (email === adminEmail || email === demoUserEmail || registeredUsers.has(email)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const passwordHash = await hashPassword(password);
  registeredUsers.set(email, {
    name,
    email,
    passwordHash,
    role: 'user',
  });

  return { ok: true, user: { name, email, role: 'user' } };
}

export function listRegisteredUsers(): { name: string; email: string; role: 'admin' | 'user' }[] {
  return Array.from(registeredUsers.values()).map(({ name, email, role }) => ({
    name,
    email,
    role,
  }));
}
