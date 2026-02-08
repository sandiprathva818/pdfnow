'use client';

import React from 'react';
import Link from 'next/link';
import { User, LogOut, Bell, Search, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardNavbarProps {
  role: 'admin' | 'user';
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({ role }) => {
  return (
    <nav className="h-20 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-8 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/10">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">PDFNow</span>
        </Link>
        
        <div className="h-6 w-px bg-gray-100 hidden md:block" />
        
        <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full">
          <div className={`w-2 h-2 rounded-full ${role === 'admin' ? 'bg-rose-500' : 'bg-blue-500'} animate-pulse`} />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">{role} Space</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center bg-gray-50 rounded-2xl px-4 py-2 border border-gray-100 w-80 group focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <Search size={18} className="text-gray-400 group-focus-within:text-primary-blue transition-colors" />
          <input 
            type="text" 
            placeholder="Search tools or data..." 
            className="bg-transparent border-none outline-none text-sm font-semibold text-gray-600 w-full ml-3 placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <button className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-primary-blue hover:bg-blue-50 rounded-xl transition-all relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
          </button>
          
          <div className="h-8 w-px bg-gray-100 mx-2" />
          
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-black text-gray-900 leading-none mb-1">{role === 'admin' ? 'System Admin' : 'Welcome back'}</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Active session</p>
            </div>
            <motion.div 
               whileHover={{ scale: 1.05 }}
               className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200 cursor-pointer overflow-hidden ring-2 ring-white"
            >
              <User size={20} className="text-gray-400" />
            </motion.div>
            <Link href="/login" className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
              <LogOut size={20} />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;
