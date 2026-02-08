'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, Star, Sparkles, Layers, Scissors, RotateCcw, ArrowDownRight, ShieldCheck, Eye, Type, PenTool, MousePointerClick, ArrowRight, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getToolsByCategory, TOOLS } from '@/lib/tools';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState<string | null>(null);
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tool categories for navigation - Updated to show all relevant tools
  const toolCategories = [
    {
      id: 'organize',
      title: 'Organize PDF',
      tools: TOOLS.filter(t => t.category === 'organize').concat([{ id: 'scan-pdf', name: 'Scan to PDF', path: '#', icon: 'scan' } as any]),
    },
    {
      id: 'optimize',
      title: 'Optimize PDF',
      tools: TOOLS.filter(t => t.category === 'optimize'),
    },
    {
      id: 'convert-to',
      title: 'Convert to PDF',
      tools: TOOLS.filter(t => t.category === 'convert' && t.id.includes('to-pdf')),
    },
    {
      id: 'convert-from',
      title: 'Convert from PDF',
      tools: TOOLS.filter(t => t.category === 'convert' && t.id.includes('pdf-to')),
    },
    {
      id: 'edit',
      title: 'Edit PDF',
      tools: TOOLS.filter(t => t.category === 'edit' || t.id === 'rotate-pdf').sort((a, b) => a.id === 'rotate-pdf' ? -1 : 1),
    },
    {
      id: 'security',
      title: 'PDF Security',
      tools: TOOLS.filter(t => t.category === 'security'),
    },
  ];

  // Identical icon helper as in ToolCard for consistency
  const getIconData = (iconId: string, toolId: string) => {
    switch (iconId || toolId) {
      case 'merge': return { color: 'bg-rose-500', icon: <Layers className="w-3 h-3" /> };
      case 'split': return { color: 'bg-rose-500', icon: <Scissors className="w-3 h-3" /> };
      case 'remove': return { color: 'bg-rose-500', icon: <Scissors className="w-3 h-3" /> };
      case 'extract': return { color: 'bg-rose-500', icon: <Layers className="w-3 h-3" /> };
      case 'organize': return { color: 'bg-orange-500', icon: <Layers className="w-3 h-3" /> };
      case 'scan': return { color: 'bg-orange-500', icon: <FileText className="w-3 h-3" /> };
      case 'rotate': return { color: 'bg-purple-600', icon: <RotateCcw className="w-3 h-3" /> };
      case 'compress': return { color: 'bg-teal-500', icon: <ArrowDownRight className="w-3 h-3 rotate-45" /> };
      case 'repair': return { color: 'bg-teal-500', icon: <ShieldCheck className="w-3 h-3" /> };
      case 'ocr': return { color: 'bg-teal-500', icon: <Eye className="w-3 h-3" /> };
      case 'jpg-pdf':
      case 'pdf-jpg': return { color: 'bg-yellow-500', char: 'JPG' };
      case 'word-pdf':
      case 'pdf-word': return { color: 'bg-blue-600', char: 'W' };
      case 'powerpoint-pdf':
      case 'pdf-powerpoint': return { color: 'bg-orange-600', char: 'P' };
      case 'excel-pdf':
      case 'pdf-excel': return { color: 'bg-emerald-600', char: 'X' };
      case 'html-pdf': return { color: 'bg-yellow-600', char: 'HTML' };
      case 'pdf-a': return { color: 'bg-blue-700', char: '/A' };
      case 'edit': return { color: 'bg-violet-600', icon: <Type className="w-3 h-3" /> };
      case 'page-numbers': return { color: 'bg-violet-500', char: '123' };
      case 'watermark': return { color: 'bg-purple-500', icon: <MousePointerClick className="w-3 h-3" /> };
      case 'crop': return { color: 'bg-violet-400', icon: <Scissors className="w-3 h-3" /> };
      case 'unlock': return { color: 'bg-blue-400', icon: <ShieldCheck className="w-3 h-3" /> };
      case 'protect': return { color: 'bg-blue-500', icon: <ShieldCheck className="w-3 h-3" /> };
      case 'sign': return { color: 'bg-blue-600', icon: <PenTool className="w-3 h-3" /> };
      case 'redact': return { color: 'bg-red-600', icon: <Eye className="w-3 h-3" /> };
      case 'compare': return { color: 'bg-gray-600', icon: <Eye className="w-3 h-3" /> };
      default: return { color: 'bg-gray-500', char: '?' };
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDropdownOpen) {
        const dropdown = dropdownRefs.current[isDropdownOpen];
        if (dropdown && !dropdown.contains(event.target as Node)) {
          setIsDropdownOpen(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  const toggleDropdown = (dropdownId: string) => {
    setIsDropdownOpen(isDropdownOpen === dropdownId ? null : dropdownId);
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="h-full flex items-center justify-between px-4 lg:px-8 max-w-[1400px] mx-auto">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 group relative">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: -2 }}
            className="w-11 h-11 bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-600 rounded-[14px] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(37,99,235,0.4)] relative overflow-hidden group-hover:shadow-[0_12px_24px_-8px_rgba(37,99,235,0.5)] transition-all"
          >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/20 pointer-events-none" />
            
            {/* Symbol: Stylized Document Layers */}
            <svg className="w-6 h-6 text-white relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Back Layer */}
              <path d="M7 4V16C7 17.1046 7.89543 18 9 18H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-40" />
              {/* Main Sheet */}
              <path d="M10 2H18C19.1046 2 20 2.89543 20 4V20C20 21.1046 19.1046 22 18 22H10C8.89543 22 8 21.1046 8 20V4C8 2.89543 8.89543 2 10 2Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              {/* "PDF" abstract mark/text symbol */}
              <path d="M11 7H17M11 11H17M11 15H14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              {/* Accent corner */}
              <path d="M8 6L11 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50" />
            </svg>
          </motion.div>
          <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">PDFNow</span>
        </Link>

        {/* Main Navigation */}
        <div className="hidden lg:flex items-center space-x-10">
          {/* All Tools Dropdown */}
          <div className="relative" ref={(el) => { dropdownRefs.current['tools'] = el; }}>
            <button
              onClick={() => toggleDropdown('tools')}
              className="flex items-center space-x-1.5 text-sm font-black text-gray-700 hover:text-primary-blue transition-colors focus-ring"
              aria-expanded={isDropdownOpen === 'tools'}
              aria-haspopup="true"
            >
              <span className="uppercase tracking-widest">All PDF tools</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isDropdownOpen === 'tools' ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {isDropdownOpen === 'tools' && (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.98 }}
                  className="absolute top-full -left-20 mt-4 bg-white rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden z-50 w-[1200px]"
                >
                  <div className="p-10 grid grid-cols-6 gap-6">
                    {toolCategories.map((category) => (
                      <div key={category.id} className="space-y-6">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">
                          {category.title}
                        </h4>
                        <div className="flex flex-col gap-2.5">
                          {category.tools.map((tool) => {
                            const iconData = getIconData(tool.icon, tool.id);
                            return (
                              <Link
                                key={tool.id}
                                href={tool.path}
                                className="group/item flex items-center space-x-3 transition-all"
                                onClick={() => setIsDropdownOpen(null)}
                              >
                                <div className={`relative flex-shrink-0 w-8 h-8 ${iconData.color} rounded-md flex items-center justify-center text-white shadow-sm ring-2 ring-white transition-transform group-hover/item:scale-110`}>
                                   {iconData.char ? (
                                      <span className="text-[7px] font-black">{iconData.char}</span>
                                   ) : (
                                      iconData.icon
                                   )}
                                   {/* Mini transition arrow as in image 2 */}
                                   <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-white rounded-[2px] shadow-sm flex items-center justify-center ring-1 ring-gray-50">
                                      <ArrowDownRight className="w-1.5 h-1.5 text-gray-400" />
                                   </div>
                                </div>
                                <span className="text-[13px] font-semibold text-gray-600 group-hover/item:text-primary-blue transition-colors">
                                  {tool.name}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gray-50/80 p-5 px-10 border-t border-gray-100 flex items-center justify-between">
                     <span className="text-xs font-bold text-gray-400 flex items-center gap-2">
                        <Sparkles className="w-3 h-3 text-blue-500" />
                        Most popular: PDF to Word, Merge PDF, Edit PDF
                     </span>
                     <Link href="/" className="text-xs font-black text-primary-blue hover:underline uppercase tracking-widest">View all tools</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <Link href="/compress-pdf" className="text-sm font-black text-gray-700 hover:text-primary-blue uppercase tracking-widest transition-colors">Compress PDF</Link>
          <Link href="/pdf-to-word" className="text-sm font-black text-gray-700 hover:text-primary-blue uppercase tracking-widest transition-colors">PDF to Word</Link>
          <Link href="/edit-pdf" className="text-sm font-black text-gray-700 hover:text-primary-blue uppercase tracking-widest transition-colors">Edit PDF</Link>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-6">
          <div className="hidden lg:flex items-center space-x-2">
            <Link href="/login" className="px-5 py-2.5 text-sm font-black text-gray-600 hover:text-primary-blue transition-colors uppercase tracking-widest">
              Login
            </Link>
            <Link href="/register" className="btn btn-primary px-6 py-2.5 text-sm uppercase tracking-widest">
              Sign up
            </Link>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-600"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden fixed inset-0 top-[72px] bg-white/95 backdrop-blur-xl z-40 overflow-y-auto"
            >
              <div className="p-6 space-y-8 pb-32">
                {toolCategories.map((category) => (
                  <div key={category.id} className="space-y-4">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{category.title}</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {category.tools.map((tool) => {
                        const iconData = getIconData(tool.icon, tool.id);
                        return (
                          <Link
                            key={tool.id}
                            href={tool.path}
                            className="flex items-center space-x-3 p-2 rounded-xl hover:bg-blue-50/50 transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <div className={`w-7 h-7 flex-shrink-0 ${iconData.color} rounded-md flex items-center justify-center text-white text-[7px] font-black`}>
                               {iconData.char || iconData.icon}
                            </div>
                            <span className="text-[13px] font-bold text-gray-700">{tool.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
                
                <div className="pt-6 border-t border-gray-100 flex flex-col gap-3">
                  <Link href="/login" className="btn btn-secondary justify-center text-sm uppercase tracking-widest">Login</Link>
                  <Link href="/register" className="btn btn-primary justify-center text-sm uppercase tracking-widest">Sign up</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Header;