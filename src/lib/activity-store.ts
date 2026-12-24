export interface RecentActivityItem {
  id: string;
  toolId: string;
  toolName: string;
  fileName: string;
  fileSize?: number;
  createdAt: number;
  expiresAt: number;
}

const STORAGE_KEY = 'pdfnow_recent_activity_v1';
export const ACTIVITY_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

/**
 * Returns non-expired recent activity items and permanently purges any
 * records older than 2 hours from localStorage.
 */
export function getRecentActivity(): RecentActivityItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as RecentActivityItem[];
    if (!Array.isArray(parsed)) return [];

    const now = Date.now();
    const active = parsed.filter(
      (item) => item && typeof item.expiresAt === 'number' && item.expiresAt > now
    );

    if (active.length !== parsed.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(active));
    }

    return active.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

/**
 * Records a local-only recent activity entry that automatically expires after 2 hours.
 * No document bytes or files are ever uploaded or stored on any server.
 */
export function recordToolActivity(params: {
  toolId: string;
  toolName: string;
  fileName: string;
  fileSize?: number;
}): void {
  if (typeof window === 'undefined') return;

  const now = Date.now();
  const current = getRecentActivity();
  const entry: RecentActivityItem = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    toolId: params.toolId,
    toolName: params.toolName,
    fileName: params.fileName,
    fileSize: params.fileSize,
    createdAt: now,
    expiresAt: now + ACTIVITY_TTL_MS,
  };

  const updated = [entry, ...current].slice(0, 50);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  // Send anonymous tool-usage count only (never file names or file bytes) to admin analytics
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'tool',
      toolId: params.toolId,
      toolName: params.toolName,
    }),
  }).catch(() => {});
}

export function deleteRecentActivityItem(id: string): RecentActivityItem[] {
  if (typeof window === 'undefined') return [];
  const next = getRecentActivity().filter((item) => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearRecentActivity(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function formatRemainingTime(expiresAt: number): string {
  const diffMs = Math.max(0, expiresAt - Date.now());
  const totalMins = Math.ceil(diffMs / 60000);
  if (totalMins <= 1) return 'Expires in <1m';
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hrs > 0 ? `Expires in ${hrs}h ${mins}m` : `Expires in ${mins}m`;
}
