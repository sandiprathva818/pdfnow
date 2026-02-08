'use client';

import React from 'react';

export const SSLSecureIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="25" y="45" width="50" height="40" rx="8" fill="currentColor" />
    <path d="M35 45V35C35 26.7157 41.7157 20 50 20C58.2843 20 65 26.7157 65 35V45" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    <circle cx="50" cy="65" r="5" fill="white" />
    <path d="M44 70L48 74L56 66" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PDFStandardIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 20H60L80 40V80C80 85.5228 75.5228 90 70 90H30C24.4772 90 20 85.5228 20 80V30C20 24.4772 24.4772 20 30 20Z" fill="currentColor" />
    <path d="M60 20V40H80" fill="#eee" />
    <text x="50" y="65" textAnchor="middle" fill="white" fontSize="16" fontWeight="900" fontFamily="Arial">PDF</text>
    <circle cx="70" cy="70" r="15" fill="#4ade80" stroke="white" strokeWidth="3" />
    <path d="M64 70L68 74L76 66" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SecurityInfrastructureIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 15L85 30V55C85 75 50 85 50 85C50 85 15 75 15 55V30L50 15Z" fill="currentColor" />
    <rect x="35" y="40" width="30" height="10" rx="2" fill="white" fillOpacity="0.2" />
    <rect x="35" y="55" width="30" height="10" rx="2" fill="white" fillOpacity="0.2" />
    <circle cx="45" cy="45" r="2" fill="white" />
    <circle cx="45" cy="60" r="2" fill="white" />
  </svg>
);
