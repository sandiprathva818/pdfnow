'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import { getToolIconMeta } from '@/lib/tool-icons';
import SeasonalWishBanner from './SeasonalWishBanner';

const QUICK_TOOL_IDS = [
  { id: 'merge-pdf', name: 'Merge PDF', hint: 'Combine multiple PDFs', path: '/merge-pdf' },
  { id: 'compress-pdf', name: 'Compress PDF', hint: 'Reduce file size cleanly', path: '/compress-pdf' },
  { id: 'pdf-to-word', name: 'PDF to Word', hint: 'Convert to editable .docx', path: '/pdf-to-word' },
  { id: 'split-pdf', name: 'Split PDF', hint: 'Extract pages or ranges', path: '/split-pdf' },
  { id: 'edit-pdf', name: 'Edit PDF', hint: 'Annotate, text & shapes', path: '/edit-pdf' },
  { id: 'sign-pdf', name: 'Sign PDF', hint: 'Draw or place signatures', path: '/sign-pdf' },
];

const QUICK_TOOLS = QUICK_TOOL_IDS.map((item) => {
  const meta = getToolIconMeta(item.id, 'w-4 h-4');
  return {
    ...item,
    badgeClass: meta.color,
    icon: meta.char ? (
      <span className="text-[9px] font-bold font-mono tracking-tight">{meta.char}</span>
    ) : (
      meta.icon
    ),
  };
});

const HeroSection = () => {
  const [query, setQuery] = useState('');
  const [disabledTools, setDisabledTools] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/tools/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.disabledTools)) {
          setDisabledTools(data.disabledTools);
        }
      })
      .catch(() => {});
  }, []);

  const displayedTools = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return QUICK_TOOLS;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(trimmed) ||
        t.description.toLowerCase().includes(trimmed) ||
        t.category.toLowerCase().includes(trimmed)
    )
      .slice(0, 6)
      .map((t) => {
        const meta = getToolIconMeta(t.icon || t.id, 'w-4 h-4');
        return {
          id: t.id,
          name: t.name,
          hint: t.description.split('.')[0],
          path: t.path,
          badgeClass: meta.color,
          icon: meta.char ? (
            <span className="text-[9px] font-bold font-mono tracking-tight">{meta.char}</span>
          ) : (
            meta.icon
          ),
        };
      });
  }, [query]);

  return (
    <section className="relative pt-24 pb-12 lg:pt-24 lg:pb-14 bg-white border-b border-slate-200/80 overflow-hidden">
      {/* Subtle architectural dot grid with soft radial mask */}
      <div
        className="absolute inset-0 bg-dot-grid pointer-events-none"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 35%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <SeasonalWishBanner />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Editorial Copy & Actions */}
          <div className="lg:col-span-7 text-left">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100/90 border border-slate-200/80 text-slate-700 text-xs font-mono mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Browser-native · {TOOLS.length} PDF utilities</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-slate-900 tracking-[-0.03em] leading-[1.1] mb-4"
            >
              Document tools built for{' '}
              <span className="text-blue-600">speed and precision.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl mb-8"
            >
              Merge, compress, convert, and edit PDFs directly in your browser.
              No watermarks, no bloated menus, and your files never leave your control.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="flex flex-wrap items-center gap-3 mb-10"
            >
              <a
                href="#tools"
                className="btn btn-primary px-5 py-3 text-sm"
              >
                Explore all tools
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/merge-pdf"
                className="btn btn-secondary px-5 py-3 text-sm"
              >
                Merge PDFs now
              </Link>
            </motion.div>

            {/* Architectural Specs Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.2 }}
              className="pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-lg"
            >
              <div>
                <div className="text-lg font-bold text-slate-900 tracking-tight font-mono">256-bit</div>
                <div className="text-xs text-slate-500 mt-0.5">TLS encryption</div>
              </div>
              <div className="border-l border-slate-200/80 pl-6">
                <div className="text-lg font-bold text-slate-900 tracking-tight font-mono">0 limits</div>
                <div className="text-xs text-slate-500 mt-0.5">No watermarks</div>
              </div>
              <div className="border-l border-slate-200/80 pl-6">
                <div className="text-lg font-bold text-slate-900 tracking-tight font-mono">{TOOLS.length}+</div>
                <div className="text-xs text-slate-500 mt-0.5">Ready-to-run tools</div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Interactive Quick-Launch Workspace */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.09)] overflow-hidden">
              {/* Top Bar */}
              <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">Quick Launch</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {query ? `${displayedTools.length} matches` : 'Most used'}
                </span>
              </div>

              {/* Search Input */}
              <div className="p-3 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Jump to a tool (e.g. compress, word, sign)..."
                    className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 border border-slate-200/80 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              {/* Tool Rows */}
              <div className="divide-y divide-slate-100 max-h-[324px] overflow-y-auto">
                {displayedTools.length > 0 ? (
                  displayedTools.map((item) => {
                    const isMaintenance = disabledTools.includes(item.id);
                    return (
                      <Link
                        key={item.id}
                        href={item.path}
                        className={`group flex items-center justify-between px-4 py-3 hover:bg-slate-50/90 transition-colors ${
                          isMaintenance ? 'opacity-75' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${item.badgeClass}`}>
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                                {item.name}
                              </span>
                              {isMaintenance && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/70 text-[10px] font-semibold flex-shrink-0">
                                  Maintenance
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 truncate">{item.hint}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-3" />
                      </Link>
                    );
                  })
                ) : (
                  <div className="px-4 py-8 text-center text-xs text-slate-500">
                    No matching tool for &ldquo;{query}&rdquo;.{' '}
                    <button
                      onClick={() => setQuery('')}
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  Private by default
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  Instant download
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
