'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PDFTool } from '@/types';
import { Star, ArrowRight, ArrowDownRight, FileText, MousePointerClick, ShieldCheck, RotateCcw, PenTool, Type, Scissors, Layers, Eye, Download, FileJson } from 'lucide-react';

interface ToolCardProps {
  tool: PDFTool;
  className?: string;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, className = '' }) => {
  const getIconData = (iconId: string) => {
    switch (iconId) {
      case 'merge':
        return { color: 'bg-rose-500', char: '', icon: <Layers className="w-5 h-5" /> };
      case 'split':
        return { color: 'bg-rose-500', char: '', icon: <Scissors className="w-5 h-5" /> };
      case 'remove':
        return { color: 'bg-rose-500', char: '', icon: <Scissors className="w-5 h-5" /> };
      case 'extract':
        return { color: 'bg-rose-500', char: '', icon: <Layers className="w-5 h-5" /> };
      case 'organize':
        return { color: 'bg-orange-500', char: '', icon: <Layers className="w-5 h-5" /> };
      case 'rotate':
        return { color: 'bg-purple-600', char: '', icon: <RotateCcw className="w-5 h-5" /> };
      case 'compress':
        return { color: 'bg-teal-500', char: '', icon: <ArrowDownRight className="w-5 h-5 rotate-45" /> };
      case 'repair':
        return { color: 'bg-teal-500', char: '', icon: <ShieldCheck className="w-5 h-5" /> };
      case 'ocr':
        return { color: 'bg-teal-500', char: '', icon: <Eye className="w-5 h-5" /> };
      case 'jpg-pdf':
      case 'pdf-jpg':
        return { color: 'bg-yellow-500', char: 'JPG', isFile: true };
      case 'word-pdf':
      case 'pdf-word':
        return { color: 'bg-blue-600', char: 'W', isFile: true };
      case 'powerpoint-pdf':
      case 'pdf-powerpoint':
        return { color: 'bg-orange-600', char: 'P', isFile: true };
      case 'excel-pdf':
      case 'pdf-excel':
        return { color: 'bg-emerald-600', char: 'X', isFile: true };
      case 'html-pdf':
        return { color: 'bg-yellow-600', char: 'HTML', isFile: true };
      case 'pdf-a':
        return { color: 'bg-blue-700', char: '/A', isFile: true };
      case 'edit':
        return { color: 'bg-violet-600', char: '', icon: <Type className="w-5 h-5" /> };
      case 'page-numbers':
        return { color: 'bg-violet-500', char: '123', isFile: true };
      case 'watermark':
        return { color: 'bg-purple-500', char: '', icon: <MousePointerClick className="w-5 h-5" /> };
      case 'crop':
        return { color: 'bg-violet-400', char: '', icon: <Scissors className="w-5 h-5" /> };
      case 'unlock':
        return { color: 'bg-blue-400', char: '', icon: <ShieldCheck className="w-5 h-5" /> };
      case 'protect':
        return { color: 'bg-blue-500', char: '', icon: <ShieldCheck className="w-5 h-5" /> };
      case 'sign':
        return { color: 'bg-blue-600', char: '', icon: <PenTool className="w-5 h-5" /> };
      case 'redact':
        return { color: 'bg-red-600', char: '', icon: <Eye className="w-5 h-5" /> };
      case 'compare':
        return { color: 'bg-gray-600', char: '', icon: <Eye className="w-5 h-5" /> };
      default:
        return { color: 'bg-gray-500', char: '?', isFile: true };
    }
  };

  const iconData = getIconData(tool.icon || tool.id);

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={`relative group h-full ${className}`}
    >
      <Link href={tool.path} className="block h-full">
        <div className="h-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100/80 hover:border-gray-200 hover:shadow-md transition-all flex flex-col items-start text-left overflow-hidden">
          
          {/* Header Row */}
          <div className="flex items-start justify-between w-full mb-6">
            <div className="relative">
              {/* Box Icon Container */}
              <div className={`w-11 h-11 ${iconData.color} rounded-lg flex items-center justify-center text-white shadow-sm ring-1 ring-white/20 z-10`}>
                {iconData.isFile ? (
                   <span className="text-[11px] font-black tracking-tighter">{iconData.char}</span>
                ) : (
                  iconData.icon
                )}
              </div>
              
              {/* Small Transition Indicator (Matches image 2 directional cues) */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-md shadow-sm border border-gray-100 flex items-center justify-center z-20">
                <ArrowDownRight className="w-3 h-3 text-gray-400" />
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              {tool.isNew && (
                <div className="relative">
                  <motion.div 
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -inset-1 bg-blue-500/20 blur-sm rounded-full"
                  />
                  <span className="relative px-3 py-1 rounded-full bg-blue-600 text-white text-[9px] font-black uppercase tracking-[0.15em] shadow-lg shadow-blue-500/20 ring-2 ring-white">
                    New
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="space-y-3 flex-grow">
            <h3 className="text-lg font-black text-gray-900 leading-tight group-hover:text-primary-blue transition-colors">
              {tool.name}
            </h3>
            <p className="text-sm font-medium text-gray-500 leading-relaxed line-clamp-3">
              {tool.description}
            </p>
          </div>

          {/* Simple Arrow Indicator (matches image 2 clean footer) */}
          <div className="mt-8 self-end opacity-0 group-hover:opacity-100 transition-opacity translate-x-1">
            <ArrowRight className="w-5 h-5 text-primary-indigo" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ToolCard;