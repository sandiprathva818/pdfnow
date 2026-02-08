'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { User, Mail, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, handle registration here
    window.location.href = '/login';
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
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-3">Create Account</h1>
            <p className="text-gray-400 font-medium text-base">Join PDFNow and manage your documents</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-1">Full Name</label>
              <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3b82f6] transition-colors pointer-events-none">
                  <User size={22} strokeWidth={1.5} />
                </div>
                <input 
                  type="text" 
                  value={name}
                  placeholder=""
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-white border-2 border-gray-50 rounded-2xl outline-none focus:border-[#3b82f6]/30 focus:bg-white transition-all font-medium text-gray-900 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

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
              <label className="block text-sm font-bold text-gray-700 ml-1">Password</label>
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
            
            <div className="flex items-start gap-3 mt-4 px-1">
               <div className="mt-0.5">
                 <CheckCircle size={18} className="text-[#3b82f6]" strokeWidth={2.5} />
               </div>
               <p className="text-sm font-bold text-gray-400 leading-tight">
                By clicking Sign Up, you agree to our <span className="text-gray-500 underline cursor-pointer">Terms</span> and <span className="text-gray-500 underline cursor-pointer">Privacy Policy</span>.
               </p>
            </div>

            <button 
              type="submit" 
              className="w-full py-5 bg-[#3b82f6] text-white rounded-2xl font-black text-base flex items-center justify-center gap-2 hover:bg-[#2563eb] shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all group"
            >
               Create Account <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-500 font-bold">
              Already have an account?{' '}
              <Link href="/login" className="text-[#3b82f6] hover:underline transition-all">
                Login
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
