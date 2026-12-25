'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Clock,
  Trash2,
  ArrowRight,
  ShieldCheck,
  FileText,
  Search,
  Star,
  AlertTriangle,
} from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';
import {
  RecentActivityItem,
  getRecentActivity,
  deleteRecentActivityItem,
  clearRecentActivity,
  formatRemainingTime,
} from '@/lib/activity-store';
import { getToolIconMeta } from '@/lib/tool-icons';
import { TOOLS } from '@/lib/tools';

const PINNED_STORAGE_KEY = 'pdfnow_pinned_tools_v1';
const DEFAULT_PINNED = ['merge-pdf', 'compress-pdf', 'pdf-to-word', 'sign-pdf', 'split-pdf', 'edit-pdf'];

function formatBytes(bytes?: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDeleteCountdown(deleteScheduledAt: number): string {
  const diffMs = Math.max(0, deleteScheduledAt - Date.now());
  const totalMins = Math.ceil(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hrs}h ${mins}m remaining`;
}

const UserDashboard = () => {
  const [activity, setActivity] = useState<RecentActivityItem[]>([]);
  const [userName, setUserName] = useState<string>('');
  const [deleteScheduledAt, setDeleteScheduledAt] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_PINNED;
    try {
      const savedPins = window.localStorage.getItem(PINNED_STORAGE_KEY);
      if (savedPins) {
        const parsed = JSON.parse(savedPins);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PINNED;
  });
  const [, setTick] = useState(0);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          if (data.user.name) setUserName(data.user.name);
          setDeleteScheduledAt(data.user.deleteScheduledAt ?? null);
        }
      })
      .catch(() => {});

    const refreshTimer = setTimeout(() => {
      setActivity(getRecentActivity());
    }, 0);

    const interval = setInterval(() => {
      setActivity(getRecentActivity());
      setTick((t) => t + 1);
    }, 30_000);

    return () => {
      clearTimeout(refreshTimer);
      clearInterval(interval);
    };
  }, []);

  const handleDelete = (id: string) => {
    setActivity(deleteRecentActivityItem(id));
  };

  const handleClearAll = () => {
    clearRecentActivity();
    setActivity([]);
  };

  const togglePin = (toolId: string) => {
    setPinnedIds((prev) => {
      const next = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId];
      try {
        window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCancelDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await fetch('/api/auth/delete-account', { method: 'DELETE' });
      if (res.ok) {
        setDeleteScheduledAt(null);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const pinnedTools = useMemo(
    () => TOOLS.filter((t) => pinnedIds.includes(t.id)).slice(0, 6),
    [pinnedIds]
  );

  const filteredActivity = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activity;
    return activity.filter(
      (item) =>
        item.fileName.toLowerCase().includes(q) ||
        item.toolName.toLowerCase().includes(q)
    );
  }, [activity, searchQuery]);

  const totalLocalBytes = useMemo(
    () => activity.reduce((sum, item) => sum + (item.fileSize || 0), 0),
    [activity]
  );

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <DashboardNavbar
        role="user"
        userName={userName}
        onDeleteScheduledChange={(val) => setDeleteScheduledAt(val)}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Scheduled Deletion Warning Banner */}
        {deleteScheduledAt && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-950">
                <span className="font-semibold">Account scheduled for deletion:</span> Your account will be permanently deleted after the 48-hour grace period ({formatDeleteCountdown(deleteScheduledAt)}).
              </div>
            </div>
            <button
              type="button"
              onClick={handleCancelDelete}
              disabled={deleteLoading}
              className="btn btn-secondary text-xs px-3.5 py-2 whitespace-nowrap self-start sm:self-auto"
            >
              Cancel Deletion
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight">
              {userName ? `${userName}'s Workspace` : 'Recent Activity'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Your recent PDF activity and quick-access tools. Click your profile above for password or account settings.
            </p>
          </div>

          <Link href="/#tools" className="btn btn-primary text-sm self-start sm:self-auto">
            Open a PDF tool
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Zero-Server-Storage & 2-Hour Auto-Delete Notice */}
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
            <span className="font-semibold">Zero server storage:</span> Uploaded and processed documents are never saved on our servers. Recent activity records below stay only in your browser and are{' '}
            <span className="font-semibold">automatically deleted after 2 hours</span>.
          </div>
        </div>

        {/* Personal 2-Hour Summary */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="text-[11px] font-medium text-slate-500">Recent Files (2h)</div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-1">{activity.length}</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="text-[11px] font-medium text-slate-500">Processed Size</div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-1">{formatBytes(totalLocalBytes)}</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="text-[11px] font-medium text-slate-500">Auto-Delete</div>
            <div className="text-xl font-bold font-mono text-emerald-600 mt-1">2 hrs</div>
          </div>
        </div>

        {/* Quick-Access Tools */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Quick Tools</h2>
            <Link href="/#tools" className="text-xs font-medium text-blue-600 hover:underline">
              View all {TOOLS.length}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {pinnedTools.map((tool) => {
              const iconMeta = getToolIconMeta(tool.icon || tool.id, 'w-4 h-4');
              return (
                <div
                  key={tool.id}
                  className="group relative flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-slate-50/70 transition-all"
                >
                  <Link href={tool.path} className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconMeta.color}`}>
                      {iconMeta.char ? (
                        <span className="text-[8px] font-bold font-mono">{iconMeta.char}</span>
                      ) : (
                        iconMeta.icon
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 truncate">
                      {tool.name}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => togglePin(tool.id)}
                    title="Unpin quick tool"
                    className="text-amber-400 hover:text-slate-400 p-0.5 flex-shrink-0 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity List */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Activity ({filteredActivity.length})
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {activity.length > 0 && (
                <div className="relative w-full sm:w-52">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter activity..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>
              )}

              {activity.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {filteredActivity.length === 0 ? (
            <div className="py-10 px-6 text-center">
              <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3 text-slate-400">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900 mb-1">
                {searchQuery ? 'No matching activity' : 'No recent activity'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
                {searchQuery
                  ? 'Try a different filename or tool name.'
                  : 'When you process a PDF with any tool, a temporary record appears here and auto-deletes after 2 hours.'}
              </p>
              {!searchQuery && (
                <Link href="/#tools" className="btn btn-secondary text-xs px-4 py-2">
                  Browse PDF tools
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredActivity.map((item) => {
                const iconMeta = getToolIconMeta(item.toolId, 'w-4 h-4');
                const sizeText = item.fileSize ? formatBytes(item.fileSize) : '';
                return (
                  <div
                    key={item.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconMeta.color}`}
                      >
                        {iconMeta.char ? (
                          <span className="text-[9px] font-bold font-mono">{iconMeta.char}</span>
                        ) : (
                          iconMeta.icon
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {item.fileName}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                          <Link
                            href={`/${item.toolId}`}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            {item.toolName}
                          </Link>
                          {sizeText && (
                            <>
                              <span>·</span>
                              <span>{sizeText}</span>
                            </>
                          )}
                          <span>·</span>
                          <span>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-mono">
                        {formatRemainingTime(item.expiresAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Delete activity record"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
