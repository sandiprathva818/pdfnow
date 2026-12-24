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
  recentEvents: ToolUsageEvent[];
  disabledTools: Set<string>;
}

const state: AnalyticsState = {
  totalTraffic: 0,
  totalToolRuns: 0,
  uniqueVisitors: new Set<string>(),
  toolCounts: new Map(),
  pageHits: new Map(),
  recentEvents: [],
  disabledTools: new Set<string>(),
};

export function recordTrafficHit(visitorKey: string, path?: string): void {
  state.totalTraffic += 1;
  if (visitorKey) {
    state.uniqueVisitors.add(visitorKey);
  }
  if (path && path.startsWith('/')) {
    state.pageHits.set(path, (state.pageHits.get(path) || 0) + 1);
  }
}

export function recordToolRun(toolId: string, toolName: string, visitorKey?: string): void {
  state.totalTraffic += 1;
  state.totalToolRuns += 1;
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
  return Array.from(state.disabledTools);
}

export function toggleToolDisabled(toolId: string): string[] {
  if (state.disabledTools.has(toolId)) {
    state.disabledTools.delete(toolId);
  } else {
    state.disabledTools.add(toolId);
  }
  return Array.from(state.disabledTools);
}

export function resetAnalytics(): void {
  state.totalTraffic = 0;
  state.totalToolRuns = 0;
  state.uniqueVisitors.clear();
  state.toolCounts.clear();
  state.pageHits.clear();
  state.recentEvents = [];
}

export function getAdminAnalytics() {
  const mostUsedTools = Array.from(state.toolCounts.values()).sort(
    (a, b) => b.count - a.count
  );

  const topPages = Array.from(state.pageHits.entries())
    .map(([path, hits]) => ({ path, hits }))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 10);

  return {
    totalTraffic: state.totalTraffic,
    totalToolRuns: state.totalToolRuns,
    uniqueVisitors: state.uniqueVisitors.size,
    mostUsedTools,
    topPages,
    recentEvents: state.recentEvents.slice(0, 15),
    disabledTools: Array.from(state.disabledTools),
  };
}
