'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, ArrowRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { sanitizeString } from '@/lib/protection';

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const sanitizedEmail = sanitizeString(email);
    const sanitizedPassword = sanitizeString(password);
    
    // Get credentials from environment variables (fallback to defaults for demo)
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@pdfnow.com';
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';
    const userEmail = process.env.NEXT_PUBLIC_USER_EMAIL || 'user@pdfnow.com';
    const userPassword = process.env.NEXT_PUBLIC_USER_PASSWORD || 'user123';
    
    // Role-based simulation
    if (sanitizedEmail === adminEmail && sanitizedPassword === adminPassword) {
      // Set auth cookies for admin
      document.cookie = 'auth-token=admin-token-123; path=/; max-age=86400'; // 24 hours
      document.cookie = 'user-role=admin; path=/; max-age=86400';
      router.push('/admin/dashboard');
    } else if (sanitizedEmail === userEmail && sanitizedPassword === userPassword) {
      // Set auth cookies for regular user
      document.cookie = 'auth-token=user-token-456; path=/; max-age=86400';
      document.cookie = 'user-role=user; path=/; max-age=86400';
      router.push('/dashboard');
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] px-4 py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white p-12 rounded-[2.5rem] shadow-[0_25px_80px_-20px_rgba(0,0,0,0.1)] border border-gray-100/50">
          <div className="text-center mb-10">
            <motion.div 
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 bg-[#3b82f6] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20"
            >
               <span className="font-bold text-white text-2xl">P</span>
            </motion.div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-3">Welcome Back</h1>
            <p className="text-gray-400 font-medium text-base">Sign in to continue to PDFNow</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-600 text-xs font-bold flex items-center gap-2 mb-2"
              >
                <Info size={14} />
                {error}
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3b82f6] transition-colors pointer-events-none">
                  <Mail size={22} strokeWidth={1.5} />
                </div>
                <input 
                  type="email" 
                  value={email}
                  placeholder=""
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-white border-2 border-gray-50 rounded-2xl outline-none focus:border-[#3b82f6]/30 focus:bg-white transition-all font-medium text-gray-900 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-bold text-gray-700 ml-1">Password</label>
                <Link href="#" className="text-xs font-bold text-[#3b82f6] hover:underline">Forgot?</Link>
              </div>
              <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3b82f6] transition-colors pointer-events-none">
                  <Lock size={22} strokeWidth={1.5} />
                </div>
                <input 
                  type="password" 
                  value={password}
                  placeholder=""
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-white border-2 border-gray-50 rounded-2xl outline-none focus:border-[#3b82f6]/30 focus:bg-white transition-all font-medium text-gray-900 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full py-5 bg-[#3b82f6] text-white rounded-2xl font-black text-base flex items-center justify-center gap-2 hover:bg-[#2563eb] shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all group mt-4"
            >
               Login <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-500 font-bold">
              Don't have an account?{' '}
              <Link href="/register" className="text-[#3b82f6] hover:underline transition-all">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
