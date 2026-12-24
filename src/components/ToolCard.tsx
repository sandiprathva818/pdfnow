'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PDFTool } from '@/types';
import { getToolIconMeta } from '@/lib/tool-icons';

interface ToolCardProps {
  tool: PDFTool;
  className?: string;
  isMaintenance?: boolean;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, className = '', isMaintenance = false }) => {
  const iconData = getToolIconMeta(tool.icon || tool.id, 'w-[18px] h-[18px]');

  return (
    <Link href={tool.path} className={`group block h-full ${className}`}>
      <div
        className={`h-full bg-white rounded-xl p-5 border shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 flex flex-col justify-between text-left ${
          isMaintenance
            ? 'border-amber-200/80 opacity-75 hover:opacity-95'
            : 'border-slate-200/80 hover:border-slate-300 hover:shadow-[0_10px_24px_-8px_rgba(15,23,42,0.09)] hover:-translate-y-0.5'
        }`}
      >
        <div>
          {/* Top Row */}
          <div className="flex items-start justify-between mb-4">
            <div className={`w-10 h-10 border ${iconData.color} rounded-lg flex items-center justify-center transition-transform duration-150 group-hover:scale-105`}>
              {iconData.char ? (
                <span className="text-[10px] font-bold font-mono tracking-tight">{iconData.char}</span>
              ) : (
                iconData.icon
              )}
            </div>

            {isMaintenance ? (
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/70 text-[11px] font-semibold">
                Maintenance
              </span>
            ) : tool.isNew ? (
              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/70 text-[11px] font-semibold">
                New
              </span>
            ) : null}
          </div>

          {/* Content */}
          <h3 className="text-[15px] font-semibold text-slate-900 leading-snug mb-1.5 group-hover:text-blue-600 transition-colors">
            {tool.name}
          </h3>
          <p className="text-[13px] text-slate-500 leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400 capitalize">
            {tool.category}
          </span>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </Link>
  );
};

export default ToolCard;
