'use client';

import React, { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  User,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TOOLS } from '@/lib/tools';
import { getToolIconMeta } from '@/lib/tool-icons';
import { getActiveHoliday } from '@/lib/seasonal';
import UserAvatar from './UserAvatar';

const emptySubscribe = () => () => {};

interface AuthUser {
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatarUrl?: string | null;
}

const Header = () => {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const activeHoliday = isClient ? getActiveHoliday() : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setAuthUser(data.user);
        } else {
          setAuthUser(null);
        }
      })
      .catch(() => setAuthUser(null));

    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pageview', path: '/' }),
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthUser(null);
    setIsMenuOpen(false);
    router.refresh();
  };

  const dashboardPath = authUser?.role === 'admin' ? '/admin/dashboard' : '/dashboard';

  const toolCategories = [
    {
      id: 'organize',
      title: 'Organize',
      tools: TOOLS.filter((t) => t.category === 'organize'),
    },
    {
      id: 'optimize',
      title: 'Optimize',
      tools: TOOLS.filter((t) => t.category === 'optimize'),
    },
    {
      id: 'convert-to',
      title: 'Convert to PDF',
      tools: TOOLS.filter((t) => t.category === 'convert' && t.id.includes('to-pdf')),
    },
    {
      id: 'convert-from',
      title: 'Convert from PDF',
      tools: TOOLS.filter((t) => t.category === 'convert' && t.id.includes('pdf-to')),
    },
    {
      id: 'edit',
      title: 'Edit',
      tools: TOOLS.filter((t) => t.category === 'edit'),
    },
    {
      id: 'security',
      title: 'Security',
      tools: TOOLS.filter((t) => t.category === 'security'),
    },
  ];

  const getIconData = (iconId: string, toolId: string) =>
    getToolIconMeta(iconId || toolId, 'w-3.5 h-3.5');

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
    <>
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="h-full flex items-center justify-between px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group relative">
          <div className="relative w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-[0_1px_2px_rgba(37,99,235,0.3)] group-hover:bg-blue-700 transition-colors">
            {activeHoliday === 'christmas' && (
              <svg
                className="w-7 h-6 absolute -top-3 -left-1.5 -rotate-12 pointer-events-none drop-shadow-sm"
                viewBox="0 0 36 28"
                fill="none"
                aria-hidden="true"
              >
                {/* Single Seamless Red Hat */}
                <path
                  d="M5 19.5C7 9.5 15 4.5 28.5 8C25.5 10.5 22.5 13 22 19.5H5Z"
                  fill="#EF4444"
                />
                {/* Soft Highlight */}
                <path
                  d="M9 15C11.5 10.5 17 8 24 8.5"
                  stroke="#FCA5A5"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                {/* White Brim */}
                <rect x="3" y="18.5" width="21" height="5" rx="2.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.9" />
                {/* Animated Pom-Pom at Tip */}
                <motion.circle
                  cx="29"
                  cy="8.5"
                  r="3.2"
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth="0.9"
                  animate={{ y: [0, -1.5, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            )}
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
          </div>
          <span className="text-[17px] font-bold tracking-tight text-slate-900">
            PDF<span className="text-blue-600">Now</span>
          </span>
        </Link>

        {/* Main Navigation */}
        <div className="hidden lg:flex items-center gap-1">
          <div className="relative" ref={(el) => { dropdownRefs.current['tools'] = el; }}>
            <button
              onClick={() => toggleDropdown('tools')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                isDropdownOpen === 'tools'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
              aria-expanded={isDropdownOpen === 'tools'}
              aria-haspopup="true"
            >
              <span>All Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isDropdownOpen === 'tools' ? 'rotate-180 text-slate-700' : ''}`} />
            </button>

            <AnimatePresence>
              {isDropdownOpen === 'tools' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full -left-24 mt-2.5 bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.14)] border border-slate-200/90 overflow-hidden z-50 w-[1040px]"
                >
                  <div className="p-7 grid grid-cols-6 gap-6">
                    {toolCategories.map((category) => (
                      <div key={category.id} className="space-y-3.5">
                        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
                          {category.title}
                        </h4>
                        <div className="flex flex-col gap-1">
                          {category.tools.map((tool) => {
                            const iconData = getIconData(tool.icon, tool.id);
                            return (
                              <Link
                                key={tool.id}
                                href={tool.path}
                                className="group/item flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                                onClick={() => setIsDropdownOpen(null)}
                              >
                                <div className={`flex-shrink-0 w-7 h-7 border ${iconData.color} rounded-md flex items-center justify-center`}>
                                  {iconData.char ? (
                                    <span className="text-[8px] font-bold font-mono tracking-tight">{iconData.char}</span>
                                  ) : (
                                    iconData.icon
                                  )}
                                </div>
                                <span className="text-[13px] font-medium text-slate-700 group-hover/item:text-slate-900 truncate">
                                  {tool.name}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-50/80 px-7 py-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Popular: <Link href="/pdf-to-word" onClick={() => setIsDropdownOpen(null)} className="font-medium text-slate-700 hover:text-blue-600">PDF to Word</Link>,{' '}
                      <Link href="/merge-pdf" onClick={() => setIsDropdownOpen(null)} className="font-medium text-slate-700 hover:text-blue-600">Merge PDF</Link>,{' '}
                      <Link href="/compress-pdf" onClick={() => setIsDropdownOpen(null)} className="font-medium text-slate-700 hover:text-blue-600">Compress PDF</Link>
                    </span>
                    <Link
                      href="/#tools"
                      onClick={() => setIsDropdownOpen(null)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Browse all {TOOLS.length} tools
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/merge-pdf" className="px-3 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors">
            Merge
          </Link>
          <Link href="/compress-pdf" className="px-3 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors">
            Compress
          </Link>
          <Link href="/pdf-to-word" className="px-3 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors">
            PDF to Word
          </Link>
          <Link href="/edit-pdf" className="px-3 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors">
            Edit PDF
          </Link>
        </div>

        {/* Right Side Actions (visible on mobile, tablet & desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {authUser ? (
            <>
              <Link
                href={dashboardPath}
                className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-slate-700 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 transition-colors"
              >
                <UserAvatar
                  name={authUser.name}
                  email={authUser.email}
                  avatarUrl={authUser.avatarUrl}
                  size="sm"
                />
                <span className="max-w-[80px] sm:max-w-none truncate">{authUser.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-[13px] font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100/70 transition-colors whitespace-nowrap"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-[13px] font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-colors shadow-sm whitespace-nowrap"
              >
                Get started
              </Link>
            </>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 ml-0.5"
          >
            {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>
    </header>

    {/* Mobile & Tablet Menu (rendered outside header so fixed inset-0 is viewport-relative) */}
    <AnimatePresence>
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.15 }}
          className="lg:hidden fixed inset-0 top-[64px] bg-white z-50 overflow-y-auto border-t border-slate-200"
        >
          <div className="p-5 space-y-6 pb-24">
            {/* Account Actions at Top */}
            <div className="pb-4 border-b border-slate-200 flex flex-col gap-2.5">
              {authUser ? (
                <>
                  <Link
                    href={dashboardPath}
                    onClick={() => setIsMenuOpen(false)}
                    className="btn btn-secondary justify-center"
                  >
                    <User className="w-4 h-4 text-blue-600" />
                    {authUser.name} ({authUser.role === 'admin' ? 'Admin' : 'Dashboard'})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-secondary justify-center text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/login" onClick={() => setIsMenuOpen(false)} className="btn btn-secondary justify-center">
                    Log in
                  </Link>
                  <Link href="/register" onClick={() => setIsMenuOpen(false)} className="btn btn-primary justify-center">
                    Get started
                  </Link>
                </div>
              )}
            </div>

            {toolCategories.map((category) => (
              <div key={category.id} className="space-y-3">
                <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {category.title}
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {category.tools.map((tool) => {
                    const iconData = getIconData(tool.icon, tool.id);
                    return (
                      <Link
                        key={tool.id}
                        href={tool.path}
                        className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <div className={`w-7 h-7 flex-shrink-0 border ${iconData.color} rounded-md flex items-center justify-center text-[8px] font-bold font-mono`}>
                          {iconData.char || iconData.icon}
                        </div>
                        <span className="text-[13px] font-medium text-slate-700 truncate">{tool.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
};

export default Header;
