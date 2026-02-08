'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';

interface ToolPageLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  toolId: string;
}

const ToolPageLayout: React.FC<ToolPageLayoutProps> = ({ title, description, children, toolId }) => {
  return (
    <div className="min-h-screen bg-[#fcfdfe] overflow-hidden relative">
      {/* Premium Animated Background */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <motion.div 
          animate={{ 
            scale: [1, 1.15, 1],
            rotate: [0, 45, 0],
            x: [0, 100, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-gradient-to-br from-blue-100/50 to-indigo-100/30 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, -60, 0],
            x: [0, -80, 0],
            y: [0, -40, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[40%] -right-[15%] w-[45%] h-[45%] bg-gradient-to-br from-rose-100/40 to-orange-100/20 rounded-full blur-[100px]"
        />
      </div>

      <div className="container mx-auto px-6 py-16 relative z-10">
        {/* Breadcrumbs / Small Label */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2 mb-6"
        >
          <Link href="/" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-primary-blue transition-colors">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Tool</span>
        </motion.div>

        {/* Content Header */}
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-4xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight"
          >
            {title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-gray-500 font-medium leading-relaxed"
          >
            {description}
          </motion.p>
        </div>

        {/* Main Tool Area - Glassmorphism Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative group">
             {/* Decorative glow behind the container */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-[3rem] blur-2xl group-hover:blur-3xl transition-all duration-500 opacity-0 group-hover:opacity-100 pointer-events-none" />
            
            <div className="bg-white/70 backdrop-blur-2xl border border-white rounded-[2.5rem] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.06)] p-8 md:p-12 transition-all duration-500 relative ring-1 ring-black/[0.02]">
              {children}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default ToolPageLayout;
