import fs from 'fs';
import path from 'path';
import os from 'os';

export interface ToolUsageEvent {
  toolId: string;
  toolName: string;
  timestamp: number;
}

interface AnalyticsState {
  totalTraffic: number;
  totalToolRuns: number;
  uniqueVisitors: Set<string>;
  toolCounts: Map<string, { toolId: string; toolName: string; count: number }>;
  pageHits: Map<string, number>;
  hourlyHits: Map<string, number>;
  recentEvents: ToolUsageEvent[];
  disabledTools: Set<string>;
}

const globalForAnalytics = globalThis as unknown as {
  __pdfnowAnalyticsState?: AnalyticsState;
};

function getStateFilePath(): string {
  // Prefer workspace-local file in dev/self-hosted; fall back to /tmp if read-only
  const localPath = path.join(process.cwd(), '.pdfnow-tools-state.json');
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    return localPath;
  } catch {
    return path.join(os.tmpdir(), 'pdfnow-tools-state.json');
  }
}

function loadPersistedDisabledTools(): string[] {
  try {
    const filePath = getStateFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.disabledTools)) {
        return parsed.disabledTools.filter((id: unknown): id is string => typeof id === 'string');
      }
    }
  } catch {
    // Ignore read errors
  }
  return [];
}

function savePersistedDisabledTools(disabledTools: Set<string>): void {
  try {
    const filePath = getStateFilePath();
    fs.writeFileSync(
      filePath,
      JSON.stringify({ disabledTools: Array.from(disabledTools) }, null, 2),
      'utf8'
    );
  } catch {
    // Ignore write errors
  }
}

function getCurrentHourKey(): string {
  const d = new Date();
  return `${d.getHours().toString().padStart(2, '0')}:00`;
}

function getState(): AnalyticsState {
  if (!globalForAnalytics.__pdfnowAnalyticsState) {
    globalForAnalytics.__pdfnowAnalyticsState = {
      totalTraffic: 0,
      totalToolRuns: 0,
      uniqueVisitors: new Set<string>(),
      toolCounts: new Map(),
      pageHits: new Map(),
      hourlyHits: new Map(),
      recentEvents: [],
      disabledTools: new Set<string>(loadPersistedDisabledTools()),
    };
  }
  return globalForAnalytics.__pdfnowAnalyticsState;
}

export function recordTrafficHit(visitorKey: string, pathStr?: string): void {
  const state = getState();
  state.totalTraffic += 1;
  const hourKey = getCurrentHourKey();
  state.hourlyHits.set(hourKey, (state.hourlyHits.get(hourKey) || 0) + 1);
  if (visitorKey) {
    state.uniqueVisitors.add(visitorKey);
  }
  if (pathStr && pathStr.startsWith('/')) {
    state.pageHits.set(pathStr, (state.pageHits.get(pathStr) || 0) + 1);
  }
}

export function recordToolRun(toolId: string, toolName: string, visitorKey?: string): void {
  const state = getState();
  state.totalTraffic += 1;
  state.totalToolRuns += 1;
  const hourKey = getCurrentHourKey();
  state.hourlyHits.set(hourKey, (state.hourlyHits.get(hourKey) || 0) + 1);
  if (visitorKey) {
    state.uniqueVisitors.add(visitorKey);
  }

  const existing = state.toolCounts.get(toolId);
  if (existing) {
    existing.count += 1;
  } else {
    state.toolCounts.set(toolId, { toolId, toolName, count: 1 });
  }

  state.recentEvents.unshift({
    toolId,
    toolName,
    timestamp: Date.now(),
  });
  if (state.recentEvents.length > 30) {
    state.recentEvents.length = 30;
  }
}

export function getDisabledTools(): string[] {
  const state = getState();
  // Re-sync from disk if another worker/process updated it
  const onDisk = loadPersistedDisabledTools();
  if (onDisk.length > 0 || state.disabledTools.size === 0) {
    state.disabledTools = new Set(onDisk);
  }
  return Array.from(state.disabledTools);
}

export function toggleToolDisabled(toolId: string): string[] {
  const state = getState();
  const normalized = toolId.trim().toLowerCase();
  // Sync latest before toggling
  const onDisk = loadPersistedDisabledTools();
  if (onDisk.length > 0 && state.disabledTools.size === 0) {
    state.disabledTools = new Set(onDisk);
  }

  if (state.disabledTools.has(normalized)) {
    state.disabledTools.delete(normalized);
  } else {
    state.disabledTools.add(normalized);
  }
  savePersistedDisabledTools(state.disabledTools);
  return Array.from(state.disabledTools);
}

export function enableAllTools(): string[] {
  const state = getState();
  state.disabledTools.clear();
  savePersistedDisabledTools(state.disabledTools);
  return [];
}

export function resetAnalytics(): void {
  const state = getState();
  state.totalTraffic = 0;
  state.totalToolRuns = 0;
  state.uniqueVisitors.clear();
  state.toolCounts.clear();
  state.pageHits.clear();
  state.hourlyHits.clear();
  state.recentEvents = [];
}

export function getAdminAnalytics() {
  const state = getState();
  const mostUsedTools = Array.from(state.toolCounts.values()).sort(
    (a, b) => b.count - a.count
  );

  const topPages = Array.from(state.pageHits.entries())
    .map(([routePath, hits]) => ({ path: routePath, hits }))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 10);

  // Build last 8 hours traffic series
  const nowHour = new Date().getHours();
  const hourlySeries = Array.from({ length: 8 }, (_, idx) => {
    const h = (nowHour - (7 - idx) + 24) % 24;
    const label = `${h.toString().padStart(2, '0')}:00`;
    return { hour: label, hits: state.hourlyHits?.get(label) || 0 };
  });

  return {
    totalTraffic: state.totalTraffic,
    totalToolRuns: state.totalToolRuns,
    uniqueVisitors: state.uniqueVisitors.size,
    mostUsedTools,
    topPages,
    hourlySeries,
    recentEvents: state.recentEvents.slice(0, 15),
    disabledTools: getDisabledTools(),
  };
}
