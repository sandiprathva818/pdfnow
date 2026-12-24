import React from 'react';
import {
  Archive,
  Code2,
  Combine,
  Crop,
  EyeOff,
  FileMinus2,
  FileOutput,
  FileUp,
  GitCompareArrows,
  Hash,
  ImageDown,
  ImagePlus,
  LayoutGrid,
  Lock,
  Minimize2,
  PencilLine,
  PenTool,
  Presentation,
  RotateCw,
  ScanText,
  Scissors,
  Stamp,
  Table2,
  Unlock,
  Wrench,
} from 'lucide-react';

export interface ToolIconMeta {
  color: string;
  icon?: React.ReactNode;
  char?: string;
}

export function getToolIconMeta(iconId: string, sizeClass: string = 'w-4 h-4'): ToolIconMeta {
  switch (iconId) {
    // Organize
    case 'merge':
    case 'merge-pdf':
      return { color: 'bg-rose-50 text-rose-600 border-rose-100', icon: <Combine className={sizeClass} /> };
    case 'split':
    case 'split-pdf':
      return { color: 'bg-orange-50 text-orange-600 border-orange-100', icon: <Scissors className={sizeClass} /> };
    case 'remove':
    case 'remove-pages':
      return { color: 'bg-red-50 text-red-600 border-red-100', icon: <FileMinus2 className={sizeClass} /> };
    case 'extract':
    case 'extract-pages':
      return { color: 'bg-indigo-50 text-indigo-600 border-indigo-100', icon: <FileOutput className={sizeClass} /> };
    case 'organize':
    case 'organize-pdf':
      return { color: 'bg-amber-50 text-amber-600 border-amber-100', icon: <LayoutGrid className={sizeClass} /> };
    case 'rotate':
    case 'rotate-pdf':
      return { color: 'bg-violet-50 text-violet-600 border-violet-100', icon: <RotateCw className={sizeClass} /> };

    // Optimize
    case 'compress':
    case 'compress-pdf':
      return { color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: <Minimize2 className={sizeClass} /> };
    case 'repair':
    case 'repair-pdf':
      return { color: 'bg-teal-50 text-teal-600 border-teal-100', icon: <Wrench className={sizeClass} /> };
    case 'ocr':
    case 'ocr-pdf':
      return { color: 'bg-cyan-50 text-cyan-600 border-cyan-100', icon: <ScanText className={sizeClass} /> };

    // Convert to PDF
    case 'jpg-pdf':
    case 'jpg-to-pdf':
      return { color: 'bg-amber-50 text-amber-600 border-amber-100', icon: <ImagePlus className={sizeClass} /> };
    case 'word-pdf':
    case 'word-to-pdf':
      return { color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <FileUp className={sizeClass} /> };
    case 'powerpoint-pdf':
    case 'powerpoint-to-pdf':
      return { color: 'bg-orange-50 text-orange-600 border-orange-100', icon: <Presentation className={sizeClass} /> };
    case 'excel-pdf':
    case 'excel-to-pdf':
      return { color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: <Table2 className={sizeClass} /> };
    case 'html-pdf':
    case 'html-to-pdf':
      return { color: 'bg-amber-50 text-amber-700 border-amber-100', icon: <Code2 className={sizeClass} /> };

    // Convert from PDF
    case 'pdf-jpg':
    case 'pdf-to-jpg':
      return { color: 'bg-yellow-50 text-yellow-700 border-yellow-200/70', icon: <ImageDown className={sizeClass} /> };
    case 'pdf-word':
    case 'pdf-to-word':
      return { color: 'bg-blue-50 text-blue-700 border-blue-100', char: 'DOC' };
    case 'pdf-powerpoint':
    case 'pdf-to-powerpoint':
      return { color: 'bg-orange-50 text-orange-700 border-orange-100', char: 'PPT' };
    case 'pdf-excel':
    case 'pdf-to-excel':
      return { color: 'bg-emerald-50 text-emerald-700 border-emerald-100', char: 'XLS' };
    case 'pdf-a':
    case 'pdf-to-pdfa':
      return { color: 'bg-indigo-50 text-indigo-700 border-indigo-100', icon: <Archive className={sizeClass} /> };

    // Edit
    case 'edit':
    case 'edit-pdf':
      return { color: 'bg-violet-50 text-violet-600 border-violet-100', icon: <PencilLine className={sizeClass} /> };
    case 'page-numbers':
    case 'add-page-numbers':
      return { color: 'bg-indigo-50 text-indigo-600 border-indigo-100', icon: <Hash className={sizeClass} /> };
    case 'watermark':
    case 'add-watermark':
      return { color: 'bg-purple-50 text-purple-600 border-purple-100', icon: <Stamp className={sizeClass} /> };
    case 'crop':
    case 'crop-pdf':
      return { color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100', icon: <Crop className={sizeClass} /> };

    // Security
    case 'unlock':
    case 'unlock-pdf':
      return { color: 'bg-sky-50 text-sky-600 border-sky-100', icon: <Unlock className={sizeClass} /> };
    case 'protect':
    case 'protect-pdf':
      return { color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <Lock className={sizeClass} /> };
    case 'sign':
    case 'sign-pdf':
      return { color: 'bg-indigo-50 text-indigo-600 border-indigo-100', icon: <PenTool className={sizeClass} /> };
    case 'redact':
    case 'redact-pdf':
      return { color: 'bg-red-50 text-red-600 border-red-100', icon: <EyeOff className={sizeClass} /> };
    case 'compare':
    case 'compare-pdf':
      return { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: <GitCompareArrows className={sizeClass} /> };

    default:
      return { color: 'bg-slate-100 text-slate-600 border-slate-200', char: 'PDF' };
  }
}
