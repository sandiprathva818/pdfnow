'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Wrench } from 'lucide-react';

const HIDDEN_PREFIXES = ['/dashboard', '/admin'];
const HIDDEN_EXACT = ['/', '/login', '/register', '/forgot-password', '/reset-password'];

const ToolTopBar: React.FC = () => {
  const pathname = usePathname();
  const [disabledTools, setDisabledTools] = useState<string[]>([]);

  const isHidden =
    !pathname ||
    HIDDEN_EXACT.includes(pathname) ||
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (isHidden) return;

    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pageview', path: pathname }),
    }).catch(() => {});

    fetch('/api/tools/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.disabledTools)) {
          setDisabledTools(data.disabledTools);
        }
      })
      .catch(() => {});
  }, [pathname, isHidden]);

  if (isHidden) {
    return null;
  }

  const currentSlug = pathname.replace(/^\//, '').split('/')[0].toLowerCase();
  const isMaintenance = disabledTools.includes(currentSlug);

  return (
    <>
      <div className="sticky top-0 z-40 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 bg-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Back</span>
            </Link>

            <span className="text-slate-200 hidden sm:inline">|</span>

            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white group-hover:bg-blue-700 transition-colors">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
              </div>
              <span className="text-[15px] font-bold tracking-tight text-slate-900">
                PDF<span className="text-blue-600">Now</span>
              </span>
            </Link>
          </div>

          <Link
            href="/#tools"
            className="text-xs sm:text-[13px] font-medium text-slate-500 hover:text-blue-600 transition-colors whitespace-nowrap"
          >
            All tools
          </Link>
        </div>
      </div>

      {isMaintenance && (
        <div className="fixed inset-0 top-14 z-30 bg-[#FAFAFB] flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <Wrench className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Tool Under Maintenance
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              This tool has been temporarily paused by the administrator for maintenance. Please check back shortly or use another PDF tool.
            </p>
            <Link href="/#tools" className="btn btn-primary text-sm px-5 py-2.5">
              Browse available tools
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default ToolTopBar;
