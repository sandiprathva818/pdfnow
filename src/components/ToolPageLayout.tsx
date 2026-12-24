'use client';

import React from 'react';

interface ToolPageLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  toolId: string;
  fullWidth?: boolean;
}

const ToolPageLayout: React.FC<ToolPageLayoutProps> = ({
  title,
  description,
  children,
  fullWidth = false,
}) => {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#FAFAFB] relative">
      <div
        className={`mx-auto px-3 sm:px-6 py-5 sm:py-8 ${
          fullWidth ? 'max-w-[1400px]' : 'max-w-4xl'
        }`}
      >
        {/* Compact Header */}
        <div className="text-center mb-5 sm:mb-7 max-w-2xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Main Tool Container */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-4 sm:p-6 md:p-7">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ToolPageLayout;
