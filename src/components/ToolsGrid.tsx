'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { TOOLS, FILTER_TAGS } from '@/lib/tools';
import ToolCard from './ToolCard';
import { Search, ShieldCheck, Zap, Lock } from 'lucide-react';

const ToolsGrid: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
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

  const filteredTools = useMemo(() => {
    let list = TOOLS;

    if (activeFilter === 'workflows') {
      list = TOOLS.filter(
        (tool) =>
          tool.id === 'merge-pdf' ||
          tool.id === 'split-pdf' ||
          tool.id === 'compress-pdf' ||
          tool.id === 'pdf-to-word' ||
          tool.id === 'word-to-pdf' ||
          tool.id === 'edit-pdf'
      );
    } else if (activeFilter !== 'all') {
      list = TOOLS.filter((tool) => tool.category === activeFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (tool) =>
          tool.name.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q) ||
          tool.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeFilter, searchQuery]);

  return (
    <>
      <section id="tools" className="tools">
        {/* Section Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              All PDF tools
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Choose a tool to organize, optimize, convert, or secure your documents.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tools..."
              aria-label="Filter tools"
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="tools__filter mb-8">
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setActiveFilter(tag.id)}
              className={`tag ${activeFilter === tag.id ? 'active' : ''}`}
              aria-pressed={activeFilter === tag.id}
            >
              {tag.label}
            </button>
          ))}
        </div>

        {/* Tools Grid */}
        <div className="tools__container">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isMaintenance={disabledTools.includes(tool.id)}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredTools.length === 0 && (
          <div className="text-center py-14 bg-white rounded-xl border border-slate-200/80 mt-4">
            <div className="text-sm font-semibold text-slate-900 mb-1">No matching tools</div>
            <p className="text-xs text-slate-500 mb-4">
              Try a different keyword or switch back to all categories.
            </p>
            <button
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="btn btn-secondary text-xs py-1.5 px-3"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* Architectural Security & Performance Strip */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Instant browser execution</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Most operations run directly in your browser without waiting on remote queues.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Strict file privacy</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                256-bit TLS encryption in transit and zero permanent file storage on our servers.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Clean, standard output</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                ISO-compliant PDF generation with no added watermarks or artificial page limits.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ToolsGrid;
