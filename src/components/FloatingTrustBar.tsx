'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FloatingTrustBar: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show only after a short delay on relevant pages
    const path = window.location.pathname;
    const isToolPage = path !== '/' && 
                      path !== '/login' && 
                      path !== '/register' && 
                      !path.includes('/dashboard');
    
    if (isToolPage) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 bg-white/90 backdrop-blur-xl p-3 pl-4 rounded-2xl shadow-[0_15px_40px_-5px_rgba(0,0,0,0.15)] border border-white max-w-sm group"
        >
          <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          
          <div className="flex-1">
            <h6 className="text-[11px] font-black uppercase tracking-wider text-gray-900 leading-none mb-1">
              SSL Encrypted
            </h6>
            <p className="text-[10px] font-bold text-gray-500 line-clamp-1">
              Your data is safe and private
            </p>
          </div>

          <button 
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors text-gray-400"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingTrustBar;
