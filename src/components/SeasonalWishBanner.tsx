'use client';

import React, { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { getActiveHoliday } from '@/lib/seasonal';

const emptySubscribe = () => () => {};

function ChristmasTreeSvg({ className = 'w-11 h-12' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 52" fill="none" aria-hidden="true">
      {/* Blinking Golden Star Glow */}
      <motion.circle
        cx="24"
        cy="8"
        r="7"
        fill="#FDE68A"
        animate={{ opacity: [0.25, 0.75, 0.25], scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '24px 8px' }}
      />
      {/* Star */}
      <motion.path
        d="M24 2L26.2 6.8L31.4 7.4L27.6 10.9L28.7 16L24 13.4L19.3 16L20.4 10.9L16.6 7.4L21.8 6.8L24 2Z"
        fill="#F59E0B"
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      />
      {/* Tree Layers */}
      <path d="M24 11L35 23H13L24 11Z" fill="#10B981" />
      <path d="M24 18L39 32H9L24 18Z" fill="#059669" />
      <path d="M24 26L43 42H5L24 26Z" fill="#047857" />
      {/* Garland */}
      <path d="M16 22C20 24.5 28 24.5 32 22" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M12 31C18 34.5 30 34.5 36 31" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M9 40C17 44 31 44 39 40" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      {/* Trunk */}
      <rect x="20.5" y="42" width="7" height="7" rx="1.5" fill="#78350F" />
      {/* Blinking Ornaments / Tree Lights */}
      <motion.circle
        cx="21" cy="20" r="1.8" fill="#F43F5E"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
      />
      <motion.circle
        cx="28" cy="27" r="1.9" fill="#FBBF24"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
      />
      <motion.circle
        cx="17" cy="30" r="1.8" fill="#38BDF8"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
      />
      <motion.circle
        cx="31" cy="37" r="1.9" fill="#F43F5E"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
      />
      <motion.circle
        cx="15" cy="38" r="1.8" fill="#FBBF24"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.5 }}
      />
      <motion.circle
        cx="24" cy="35" r="1.8" fill="#38BDF8"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: 0.8 }}
      />
    </svg>
  );
}

function GiftBoxSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 12C17 7 12 8 13 12C14 14 18 13 20 12Z" fill="#FBBF24" />
      <path d="M20 12C23 7 28 8 27 12C26 14 22 13 20 12Z" fill="#F59E0B" />
      <rect x="6" y="12" width="28" height="6" rx="1.5" fill="#E11D48" />
      <rect x="8" y="18" width="24" height="16" rx="2" fill="#BE123C" />
      <rect x="18" y="12" width="4" height="22" fill="#FBBF24" />
    </svg>
  );
}

function FireworksSvg({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <motion.svg
      className={className}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      animate={{ scale: [0.95, 1.06, 0.95] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="22" cy="22" r="4" fill="#FBBF24" />
      <path d="M22 4V12M22 32V40M4 22H12M32 22H40" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M9.5 9.5L15 15M29 29L34.5 34.5M34.5 9.5L29 15M15 29L9.5 34.5" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
      <motion.circle cx="9" cy="22" r="2.2" fill="#F43F5E" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.3, repeat: Infinity }} />
      <motion.circle cx="35" cy="22" r="2.2" fill="#34D399" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.3, repeat: Infinity, delay: 0.3 }} />
      <motion.circle cx="22" cy="9" r="2.2" fill="#FBBF24" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.3, repeat: Infinity, delay: 0.6 }} />
      <motion.circle cx="22" cy="35" r="2.2" fill="#A78BFA" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.3, repeat: Infinity, delay: 0.9 }} />
    </motion.svg>
  );
}

const FAIRY_LIGHTS = [
  'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]',
  'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]',
  'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]',
  'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]',
];

const NEWYEAR_LIGHTS = [
  'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]',
  'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]',
  'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]',
  'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)]',
];

const SeasonalWishBanner: React.FC = () => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) return null;

  const holiday = getActiveHoliday();
  if (!holiday) return null;

  if (holiday === 'christmas') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-7 relative overflow-hidden rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-rose-50/90 via-amber-50/40 to-emerald-50/90 shadow-[0_10px_30px_-10px_rgba(5,150,105,0.18)]"
      >
        {/* Top Fairy Lights */}
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-200/60 via-amber-200/60 to-emerald-200/60 flex items-center justify-around px-4">
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.16 }}
              className={`w-1.5 h-1.5 rounded-full ${FAIRY_LIGHTS[i % FAIRY_LIGHTS.length]}`}
            />
          ))}
        </div>

        {/* Twinkling Snowflakes */}
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="pointer-events-none absolute top-3 left-1/4 text-rose-300 text-xs select-none"
        >
          ❄
        </motion.span>
        <motion.span
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.6, repeat: Infinity, delay: 0.8 }}
          className="pointer-events-none absolute bottom-2 right-1/4 text-emerald-400 text-xs select-none"
        >
          ❄
        </motion.span>
        <motion.span
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: 0.4 }}
          className="pointer-events-none absolute top-4 right-1/3 text-amber-400 text-[11px] select-none"
        >
          ✦
        </motion.span>

        <div className="relative z-10 px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <ChristmasTreeSvg className="w-11 h-12 flex-shrink-0 drop-shadow-sm" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Merry Christmas!
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-600 to-emerald-600 text-white text-[10px] font-semibold tracking-wide shadow-xs">
                  Season&apos;s Greetings
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                Wishing you warm holidays, joy, and effortless document workflows.
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 flex-shrink-0">
            <GiftBoxSvg className="w-8 h-8 drop-shadow-xs" />
            <ChristmasTreeSvg className="w-11 h-12 drop-shadow-sm" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-7 relative overflow-hidden rounded-2xl border border-indigo-400/30 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-[0_14px_36px_-10px_rgba(30,41,59,0.45)]"
    >
      {/* Top Celebration Lights */}
      <div className="h-1.5 w-full bg-white/5 flex items-center justify-around px-4">
        {Array.from({ length: 14 }).map((_, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.14 }}
            className={`w-1.5 h-1.5 rounded-full ${NEWYEAR_LIGHTS[i % NEWYEAR_LIGHTS.length]}`}
          />
        ))}
      </div>

      {/* Twinkling Confetti Stars */}
      <motion.span
        animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        className="pointer-events-none absolute top-3.5 left-1/4 text-amber-300 text-xs select-none"
      >
        ✦
      </motion.span>
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.2, 0.9] }}
        transition={{ duration: 2.6, repeat: Infinity, delay: 0.6 }}
        className="pointer-events-none absolute bottom-2.5 right-1/4 text-sky-300 text-xs select-none"
      >
        ✦
      </motion.span>
      <motion.span
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2.0, repeat: Infinity, delay: 1.0 }}
        className="pointer-events-none absolute top-4 right-1/3 text-rose-300 text-[10px] select-none"
      >
        ★
      </motion.span>

      <div className="relative z-10 px-4 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <FireworksSvg className="w-11 h-11 flex-shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-white">
                Happy New Year 2027!
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[10px] font-bold tracking-wide shadow-xs">
                Warm Wishes · 2027
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 mt-0.5 leading-snug">
              Wishing you a joyful, healthy, and successful year ahead with effortless PDFs!
            </p>
          </div>
        </div>

        <FireworksSvg className="hidden sm:block w-11 h-11 flex-shrink-0" />
      </div>
    </motion.div>
  );
};

export default SeasonalWishBanner;
