'use client';

import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import TrustBadges from './TrustBadges';

const SecurityInfoItem: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <section className={`security-info max-w-4xl mx-auto mt-16 p-8 bg-white/50 backdrop-blur-sm rounded-[2.5rem] border border-gray-100 text-center ${className}`}>
      <div className="inline-flex items-center justify-center w-12 h-12 bg-green-50 rounded-2xl mb-4">
        <ShieldCheck className="text-green-600 w-6 h-6" />
      </div>
      <h4 className="text-xl font-black text-gray-900 mb-2">Your PDFs are safe</h4>
      <p className="text-gray-500 font-medium mb-8">
        We never store files longer than required. All files are automatically deleted after processing.
      </p>

      <TrustBadges className="opacity-80 border-t border-gray-100 pt-8" />
      
      <div className="mt-8 flex items-center justify-center gap-2 text-[11px] font-bold text-gray-400 bg-gray-50/50 py-2 px-4 rounded-full w-fit mx-auto">
        <Info size={14} className="text-blue-500" />
        Processing happens securely in your browser when possible.
      </div>
    </section>
  );
};

export default SecurityInfoItem;
