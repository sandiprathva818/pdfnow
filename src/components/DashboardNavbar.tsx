'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, ArrowLeft, ChevronDown } from 'lucide-react';
import UserAvatar from './UserAvatar';
import AccountSettingsModal, { AccountUserInfo } from './AccountSettingsModal';

interface DashboardNavbarProps {
  role: 'admin' | 'user';
  userName?: string;
  onDeleteScheduledChange?: (deleteScheduledAt: number | null) => void;
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  role,
  userName,
  onDeleteScheduledChange,
}) => {
  const router = useRouter();
  const [accountUser, setAccountUser] = useState<AccountUserInfo | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setAccountUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const displayName = accountUser?.name || userName || (role === 'admin' ? 'Admin' : 'User');

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link href="/" className="inline-flex items-center gap-2 group flex-shrink-0">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white group-hover:bg-blue-700 transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
              </div>
              <span className="text-[16px] font-bold tracking-tight text-slate-900">
                PDF<span className="text-blue-600">Now</span>
              </span>
            </Link>

            <span className="text-slate-200 hidden sm:inline">|</span>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                role === 'admin'
                  ? 'bg-rose-50 text-rose-700 border-rose-200/70'
                  : 'bg-blue-50 text-blue-700 border-blue-200/70'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  role === 'admin' ? 'bg-rose-500' : 'bg-blue-600'
                }`}
              />
              {role === 'admin' ? 'Admin Console' : 'User Workspace'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Clickable Profile Button (Avatar + Name) */}
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              title="Open account settings"
              className="inline-flex items-center gap-2 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-slate-700 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 transition-colors cursor-pointer"
            >
              <UserAvatar
                name={displayName}
                email={accountUser?.email}
                avatarUrl={accountUser?.avatarUrl}
                size="sm"
              />
              <span className="max-w-[72px] sm:max-w-[140px] truncate">{displayName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 bg-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Tools</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 bg-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {accountUser && (
        <AccountSettingsModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={accountUser}
          onDeleteScheduledChange={(val) => {
            setAccountUser((prev) => (prev ? { ...prev, deleteScheduledAt: val } : prev));
            onDeleteScheduledChange?.(val);
          }}
        />
      )}
    </>
  );
};

export default DashboardNavbar;
