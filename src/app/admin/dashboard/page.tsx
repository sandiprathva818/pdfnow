'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Users,
  Zap,
  RefreshCw,
  ShieldCheck,
  Clock,
  Download,
  RotateCcw,
  Globe,
  Search,
  Wrench,
  CheckCheck,
} from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { getToolIconMeta } from '@/lib/tool-icons';
import { TOOLS } from '@/lib/tools';

interface AdminAnalyticsData {
  totalTraffic: number;
  totalToolRuns: number;
  uniqueVisitors: number;
  mostUsedTools: { toolId: string; toolName: string; count: number }[];
  topPages: { path: string; hits: number }[];
  hourlySeries: { hour: string; hits: number }[];
  recentEvents: { toolId: string; toolName: string; timestamp: number }[];
  disabledTools: string[];
  registeredUsers: {
    name: string;
    email: string;
    role: 'admin' | 'user';
    authProvider: 'local' | 'google';
    deleteScheduledAt: number | null;
  }[];
}

type AdminTab = 'overview' | 'tools' | 'users';
type ToolFilter = 'all' | 'active' | 'maintenance';

const AdminDashboard = () => {
  const router = useRouter();
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [liveRefresh, setLiveRefresh] = useState(false);
  const [toolSearch, setToolSearch] = useState('');
  const [toolFilter, setToolFilter] = useState<ToolFilter>('all');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/analytics', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/login?redirect=/admin/dashboard');
        return;
      }
      if (res.status === 403) {
        router.push('/dashboard');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load analytics.');
      }
      const json = (await res.json()) as AdminAnalyticsData;
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load admin analytics.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    if (!liveRefresh) return;
    const interval = setInterval(fetchAnalytics, 10_000);
    return () => clearInterval(interval);
  }, [liveRefresh, fetchAnalytics]);

  const handleExportCSV = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Traffic', String(data.totalTraffic)],
      ['Tools Executed', String(data.totalToolRuns)],
      ['Unique Visitors', String(data.uniqueVisitors)],
      [''],
      ['Tool', 'Executions'],
      ...data.mostUsedTools.map((t) => [t.toolName, String(t.count)]),
      [''],
      ['Page Path', 'Hits'],
      ...data.topPages.map((p) => [p.path, String(p.hits)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pdfnow-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetStats = async () => {
    const res = await fetch('/api/analytics', { method: 'DELETE' });
    if (res.ok) {
      fetchAnalytics();
    }
  };

  const handleToggleTool = async (toolId: string) => {
    setTogglingId(toolId);
    try {
      const res = await fetch('/api/analytics', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId }),
      });
      if (res.ok) {
        const json = await res.json();
        setData((prev) =>
          prev ? { ...prev, disabledTools: json.disabledTools || [] } : prev
        );
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleEnableAllTools = async () => {
    setTogglingId('__all__');
    try {
      const res = await fetch('/api/analytics', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'enable-all' }),
      });
      if (res.ok) {
        setData((prev) => (prev ? { ...prev, disabledTools: [] } : prev));
      }
    } finally {
      setTogglingId(null);
    }
  };

  const disabledSet = useMemo(() => new Set(data?.disabledTools || []), [data?.disabledTools]);

  const toolUsageMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of data?.mostUsedTools || []) {
      map.set(item.toolId, item.count);
    }
    return map;
  }, [data?.mostUsedTools]);

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return TOOLS.filter((t) => {
      const isDisabled = disabledSet.has(t.id);
      if (toolFilter === 'active' && isDisabled) return false;
      if (toolFilter === 'maintenance' && !isDisabled) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [toolSearch, toolFilter, disabledSet]);

  const topTool = data?.mostUsedTools?.[0];
  const maxToolCount = topTool?.count || 1;
  const maxHourlyHits = Math.max(1, ...(data?.hourlySeries?.map((h) => h.hits) || [1]));

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <DashboardNavbar role="admin" userName="Administrator" />

      <main className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {/* Header & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight">
              Admin Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Traffic, most used tools, tool availability, and registered users. Zero user files are stored.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLiveRefresh((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                liveRefresh
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${liveRefresh ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
              Live {liveRefresh ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={!data}
              className="btn btn-secondary text-xs px-3 py-1.5 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={handleResetStats}
              className="btn btn-secondary text-xs px-3 py-1.5 hover:text-red-600 hover:border-red-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={fetchAnalytics}
              disabled={loading}
              className="btn btn-primary text-xs px-3.5 py-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Traffic &amp; Analytics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tools')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'tools'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Manage Tools ({TOOLS.length})
            {disabledSet.size > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px] font-bold">
                {disabledSet.size}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'users'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users ({data?.registeredUsers?.length ?? 0})
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
            {error}
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            {/* KPI Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-slate-500">Total Traffic</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                    <Activity className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
                  {data ? data.totalTraffic.toLocaleString() : '—'}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Page &amp; tool requests</div>
              </div>

              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-slate-500">Tools Executed</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
                  {data ? data.totalToolRuns.toLocaleString() : '—'}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Anonymous tool runs</div>
              </div>

              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-slate-500">Unique Visitors</span>
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
                  {data ? data.uniqueVisitors.toLocaleString() : '—'}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Daily IP buckets</div>
              </div>

              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-slate-500">Most Used Tool</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {topTool ? topTool.toolName : 'No runs yet'}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {topTool ? `${topTool.count} runs` : 'Waiting for usage'}
                </div>
              </div>
            </div>

            {/* 8-Hour Traffic Chart */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-slate-900">Traffic Activity (Last 8 Hours)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Hourly pageviews and tool executions</p>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Live server metrics</span>
              </div>
              <div className="grid grid-cols-8 gap-2 sm:gap-3 items-end h-28 pt-2">
                {(data?.hourlySeries || []).map((slot) => {
                  const heightPct = slot.hits === 0 ? 6 : Math.max(12, Math.round((slot.hits / maxHourlyHits) * 100));
                  return (
                    <div key={slot.hour} className="flex flex-col items-center justify-end h-full gap-1.5 group">
                      <span className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        {slot.hits}
                      </span>
                      <div className="w-full max-w-[36px] flex-1 flex items-end">
                        <div
                          title={`${slot.hour}: ${slot.hits} hits`}
                          className={`w-full rounded-t-md transition-all duration-300 ${
                            slot.hits > 0 ? 'bg-blue-600 group-hover:bg-blue-700' : 'bg-slate-100'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{slot.hour.slice(0, 2)}h</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Breakdown Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
              {/* Most Used Tools */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Most Used Tools</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Ranked by total executions</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-md">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Zero file data
                  </span>
                </div>

                {!data || data.mostUsedTools.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500">
                    No tool usage recorded yet. Process a PDF with any tool to see live rankings here.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {data.mostUsedTools.map((tool) => {
                      const iconMeta = getToolIconMeta(tool.toolId, 'w-3.5 h-3.5');
                      const pct = Math.max(6, Math.round((tool.count / maxToolCount) * 100));
                      return (
                        <div key={tool.toolId} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-7 h-7 rounded-md border flex items-center justify-center flex-shrink-0 ${iconMeta.color}`}>
                                {iconMeta.char ? (
                                  <span className="text-[8px] font-bold font-mono">{iconMeta.char}</span>
                                ) : (
                                  iconMeta.icon
                                )}
                              </div>
                              <span className="font-medium text-slate-800 truncate">{tool.toolName}</span>
                            </div>
                            <span className="font-mono font-semibold text-slate-900 ml-3">
                              {tool.count}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Visited Pages + Recent Traffic */}
              <div className="lg:col-span-6 space-y-5 sm:space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Top Visited Pages</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Route traffic breakdown</p>
                    </div>
                    <Globe className="w-4 h-4 text-slate-400" />
                  </div>

                  {!data || data.topPages.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      No page traffic recorded yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.topPages.map((p) => (
                        <div key={p.path} className="py-2 flex items-center justify-between text-xs">
                          <span className="font-mono text-slate-700 truncate">{p.path}</span>
                          <span className="font-mono font-semibold text-slate-900 ml-3">{p.hits}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Recent Tool Traffic</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Latest anonymous tool executions</p>
                    </div>
                    <Clock className="w-4 h-4 text-slate-400" />
                  </div>

                  {!data || data.recentEvents.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      No recent traffic events yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.recentEvents.map((ev, idx) => (
                        <div key={`${ev.toolId}-${ev.timestamp}-${idx}`} className="py-2 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{ev.toolName}</span>
                          <span className="font-mono text-slate-400">
                            {new Date(ev.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'tools' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Tool Availability</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toggle any PDF tool between Active and Maintenance mode.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
                  {(['all', 'active', 'maintenance'] as ToolFilter[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setToolFilter(f)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                        toolFilter === f ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {disabledSet.size > 0 && (
                  <button
                    type="button"
                    onClick={handleEnableAllTools}
                    disabled={togglingId === '__all__'}
                    className="btn btn-secondary text-xs px-3 py-1.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Enable All
                  </button>
                )}

                <div className="relative w-full sm:w-52">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={toolSearch}
                    onChange={(e) => setToolSearch(e.target.value)}
                    placeholder="Search tools..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredTools.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No tools match your current filter.
                </div>
              ) : (
                filteredTools.map((tool) => {
                  const isDisabled = disabledSet.has(tool.id);
                  const runs = toolUsageMap.get(tool.id) || 0;
                  const iconMeta = getToolIconMeta(tool.icon || tool.id, 'w-3.5 h-3.5');
                  return (
                    <div
                      key={tool.id}
                      className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconMeta.color}`}>
                          {iconMeta.char ? (
                            <span className="text-[8px] font-bold font-mono">{iconMeta.char}</span>
                          ) : (
                            iconMeta.icon
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">{tool.name}</div>
                          <div className="text-[11px] text-slate-400 capitalize truncate">
                            {tool.category} · {runs} {runs === 1 ? 'run' : 'runs'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={togglingId === tool.id}
                        onClick={() => handleToggleTool(tool.id)}
                        className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer flex-shrink-0 ${
                          isDisabled
                            ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {isDisabled ? 'Maintenance' : 'Active'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">Registered Users</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Accounts created via Email/Password or Google OAuth (passwords are PBKDF2-SHA256 hashed).
                </p>
              </div>

              {!data || data.registeredUsers.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No newly registered users in this server session yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.registeredUsers.map((u) => (
                    <div key={u.email} className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{u.name}</div>
                        <div className="text-xs text-slate-500 truncate">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {u.deleteScheduledAt && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium">
                            48h Deletion Pending
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-medium capitalize">
                          {u.authProvider}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium capitalize">
                          {u.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-5 space-y-3 h-fit">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Security Posture
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Sessions: HMAC-SHA256 signed <code className="font-mono text-slate-800">HttpOnly</code> cookies</li>
                <li>• Passwords: PBKDF2-SHA256 (100k iterations)</li>
                <li>• Temp Mail: 160+ disposable domains blocked</li>
                <li>• Proxy: SSRF &amp; XSS hardened</li>
                <li>• User files: Zero server-side storage</li>
                <li>• User activity: Auto-deleted after 2 hours</li>
                <li>• Account deletion: 48-hour grace period</li>
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
