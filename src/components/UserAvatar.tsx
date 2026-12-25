'use client';

import React, { useState } from 'react';

interface UserAvatarProps {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

function getInitials(name?: string, email?: string): string {
  const cleanName = (name || '').trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = (email || '').trim();
  if (cleanEmail) return cleanEmail[0].toUpperCase();
  return 'U';
}

const SIZE_CLASSES = {
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-11 h-11 text-sm',
};

const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  email,
  avatarUrl,
  size = 'sm',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = SIZE_CLASSES[size];

  if (avatarUrl && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name || email || 'Profile'}
        onError={() => setImgFailed(true)}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover border border-slate-200 flex-shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center flex-shrink-0 select-none`}
    >
      {getInitials(name, email)}
    </span>
  );
};

export default UserAvatar;
