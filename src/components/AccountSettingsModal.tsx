'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  KeyRound,
  Trash2,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import UserAvatar from './UserAvatar';

export interface AccountUserInfo {
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatarUrl?: string | null;
  authProvider?: 'local' | 'google';
  deleteScheduledAt?: number | null;
}

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AccountUserInfo;
  onDeleteScheduledChange?: (deleteScheduledAt: number | null) => void;
}

function formatDeleteCountdown(deleteScheduledAt: number): string {
  const diffMs = Math.max(0, deleteScheduledAt - Date.now());
  const totalMins = Math.ceil(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hrs}h ${mins}m remaining`;
}

const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  onDeleteScheduledChange,
}) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'password' | 'delete'>('password');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [scheduledAt, setScheduledAt] = useState<number | null>(
    user.deleteScheduledAt ?? null
  );

  if (!isOpen) return null;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setPwLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPwError(data.error || 'Could not update password.');
        return;
      }

      setPwSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setPwError('Network error. Please try again.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleScheduleDelete = async () => {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      const res = await fetch('/api/auth/delete-account', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data.error || 'Could not schedule deletion.');
        return;
      }
      setScheduledAt(data.deleteScheduledAt);
      setConfirmingDelete(false);
      onDeleteScheduledChange?.(data.deleteScheduledAt);
      try {
        window.localStorage.removeItem('pdfnow_recent_activity_v1');
        window.localStorage.removeItem('pdfnow_pinned_tools_v1');
      } catch {
        // Ignore storage errors
      }
      onClose();
      router.push('/login?notice=deletion_scheduled');
      router.refresh();
    } catch {
      setDeleteError('Network error. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCancelDelete = async () => {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      const res = await fetch('/api/auth/delete-account', { method: 'DELETE' });
      if (res.ok) {
        setScheduledAt(null);
        onDeleteScheduledChange?.(null);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              name={user.name}
              email={user.email}
              avatarUrl={user.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {user.name}
              </div>
              <div className="text-xs text-slate-500 truncate">{user.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account settings"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50/60">
          <button
            type="button"
            onClick={() => setActiveTab('password')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'password'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Change Password
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('delete')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'delete'
                ? 'bg-white text-red-600 shadow-sm border border-red-200/80'
                : 'text-slate-500 hover:text-red-600'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Account
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto">
          {activeTab === 'password' ? (
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              {pwError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                  {pwError}
                </div>
              )}
              {pwSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  {pwSuccess}
                </div>
              )}

              {user.authProvider !== 'google' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Current password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  minLength={8}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="w-full btn btn-primary py-2.5 text-sm disabled:opacity-60"
              >
                {pwLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Password'
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
                When you request account deletion, your account is scheduled to be permanently removed after <span className="font-semibold text-slate-900">48 hours</span>. You can cancel anytime within those 48 hours.
              </div>

              {deleteError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                  {deleteError}
                </div>
              )}

              {scheduledAt ? (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Scheduled for deletion ({formatDeleteCountdown(scheduledAt)}).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelDelete}
                    disabled={deleteLoading}
                    className="w-full btn btn-secondary text-xs py-2"
                  >
                    Cancel Deletion
                  </button>
                </div>
              ) : !confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="w-full btn btn-secondary text-sm py-2.5 text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account (48h)
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleScheduleDelete}
                    disabled={deleteLoading}
                    className="flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {deleteLoading ? 'Scheduling...' : 'Confirm Delete (48h)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="flex-1 btn btn-secondary text-xs py-2.5"
                  >
                    Keep Account
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountSettingsModal;
