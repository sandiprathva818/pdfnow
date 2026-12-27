import { hashPassword, verifyPasswordHash } from './auth';
import { isDisposableEmail } from './disposable-emails';

export const ACCOUNT_DELETE_DELAY_MS = 48 * 60 * 60 * 1000; // 48 hours

export interface StoredUser {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
  authProvider: 'local' | 'google';
  avatarUrl?: string;
  deleteScheduledAt?: number;
}

const registeredUsers = new Map<string, StoredUser>();

// Track failed login attempts per IP to prevent brute force
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function purgeExpiredAccounts(): void {
  const now = Date.now();
  for (const [email, user] of registeredUsers.entries()) {
    if (user.deleteScheduledAt && user.deleteScheduledAt <= now) {
      registeredUsers.delete(email);
    }
  }
}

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
  purgeExpiredAccounts();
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
    // Allow demo user to still work if not overridden by a registered record
    const existingDemo = registeredUsers.get(email);
    if (!existingDemo) {
      return { name: 'User', email: demoUserEmail, role: 'user' };
    }
  }

  // 2. Check registered users
  const user = registeredUsers.get(email);
  if (!user || !user.passwordHash) return null;

  const valid = await verifyPasswordHash(password, user.passwordHash);
  if (!valid) return null;

  // Logging back in within 48h automatically cancels scheduled deletion
  if (user.deleteScheduledAt) {
    delete user.deleteScheduledAt;
  }

  return { name: user.name, email: user.email, role: user.role };
}

export async function registerNewUser(
  nameInput: string,
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; user: { name: string; email: string; role: 'user' } } | { ok: false; error: string }> {
  purgeExpiredAccounts();
  const name = nameInput.trim();
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput;

  if (!name || name.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (isDisposableEmail(email)) {
    return {
      ok: false,
      error: 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
    };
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
    authProvider: 'local',
  });

  return { ok: true, user: { name, email, role: 'user' } };
}

export function listRegisteredUsers(): {
  name: string;
  email: string;
  role: 'admin' | 'user';
  authProvider: 'local' | 'google';
  deleteScheduledAt: number | null;
}[] {
  purgeExpiredAccounts();
  return Array.from(registeredUsers.values()).map(
    ({ name, email, role, authProvider, deleteScheduledAt }) => ({
      name,
      email,
      role,
      authProvider,
      deleteScheduledAt: deleteScheduledAt ?? null,
    })
  );
}

export function upsertOAuthUser(
  nameInput: string,
  emailInput: string,
  avatarUrlInput?: string
): { name: string; email: string; role: 'admin' | 'user'; avatarUrl?: string } {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();
  const name = nameInput.trim() || email.split('@')[0];
  const avatarUrl = avatarUrlInput?.trim() || undefined;
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pdfnow.com').toLowerCase();
  const role: 'admin' | 'user' = email === adminEmail ? 'admin' : 'user';

  if (role === 'user') {
    const existing = registeredUsers.get(email);
    if (!existing) {
      registeredUsers.set(email, {
        name,
        email,
        passwordHash: '',
        role: 'user',
        authProvider: 'google',
        avatarUrl,
      });
    } else {
      // Logging back in within 48h automatically cancels scheduled deletion
      if (existing.deleteScheduledAt) {
        delete existing.deleteScheduledAt;
      }
      if (avatarUrl) {
        existing.avatarUrl = avatarUrl;
      }
    }
  }

  return { name, email, role, avatarUrl };
}

export function getAccountMeta(emailInput: string): {
  authProvider: 'local' | 'google';
  avatarUrl?: string;
  deleteScheduledAt: number | null;
} {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();
  const user = registeredUsers.get(email);
  return {
    authProvider: user?.authProvider || 'local',
    avatarUrl: user?.avatarUrl,
    deleteScheduledAt: user?.deleteScheduledAt ?? null,
  };
}

export async function changeUserPassword(
  emailInput: string,
  nameInput: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();

  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters long.' };
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pdfnow.com').toLowerCase();
  if (email === adminEmail) {
    return { ok: false, error: 'Admin password is managed via environment variables.' };
  }

  let user = registeredUsers.get(email);
  const demoUserEmail = (process.env.USER_EMAIL || 'user@pdfnow.com').toLowerCase();
  const demoUserPassword = process.env.USER_PASSWORD || 'user123';

  if (!user && email === demoUserEmail) {
    if (currentPassword !== demoUserPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    const newHash = await hashPassword(newPassword);
    user = {
      name: nameInput || 'User',
      email,
      passwordHash: newHash,
      role: 'user',
      authProvider: 'local',
    };
    registeredUsers.set(email, user);
    return { ok: true };
  }

  if (!user) {
    return { ok: false, error: 'Account not found.' };
  }

  // If user has a local password, verify currentPassword first
  if (user.passwordHash) {
    const valid = await verifyPasswordHash(currentPassword, user.passwordHash);
    if (!valid) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
  }

  user.passwordHash = await hashPassword(newPassword);
  return { ok: true };
}

export function getUserForPasswordReset(emailInput: string): StoredUser | null {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();
  const user = registeredUsers.get(email);
  if (!user || user.authProvider === 'google' || !user.passwordHash) {
    return null;
  }
  return user;
}

export async function resetUserPassword(
  emailInput: string,
  expectedFingerprint: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  purgeExpiredAccounts();
  if (newPassword.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }

  const email = emailInput.trim().toLowerCase();
  const user = registeredUsers.get(email);
  if (!user || !user.passwordHash) {
    return { ok: false, error: 'Reset link is invalid or expired.' };
  }

  if (user.passwordHash.slice(0, 16) !== expectedFingerprint) {
    return { ok: false, error: 'This reset link has already been used.' };
  }

  user.passwordHash = await hashPassword(newPassword);
  return { ok: true };
}

export function scheduleAccountDeletion(
  emailInput: string,
  nameInput: string
): { ok: true; deleteScheduledAt: number } | { ok: false; error: string } {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pdfnow.com').toLowerCase();
  if (email === adminEmail) {
    return { ok: false, error: 'Admin account cannot be scheduled for deletion.' };
  }

  let user = registeredUsers.get(email);
  if (!user) {
    user = {
      name: nameInput || 'User',
      email,
      passwordHash: '',
      role: 'user',
      authProvider: 'local',
    };
    registeredUsers.set(email, user);
  }

  const deleteScheduledAt = Date.now() + ACCOUNT_DELETE_DELAY_MS;
  user.deleteScheduledAt = deleteScheduledAt;
  return { ok: true, deleteScheduledAt };
}

export function cancelAccountDeletion(emailInput: string): boolean {
  purgeExpiredAccounts();
  const email = emailInput.trim().toLowerCase();
  const user = registeredUsers.get(email);
  if (!user) return false;
  delete user.deleteScheduledAt;
  return true;
}
