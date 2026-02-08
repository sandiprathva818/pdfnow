'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  change: number;
  isPositive: boolean;
  icon: React.ReactNode;
  color: 'blue' | 'indigo' | 'green' | 'rose' | 'orange' | 'emerald';
  isListView?: boolean;
}

const AnalyticsCard: React.FC<AnalyticsCardProps> = ({ title, value, change, isPositive, icon, color, isListView }) => {
  const [randomWidth, setRandomWidth] = React.useState(0);

  React.useEffect(() => {
    setRandomWidth(Math.random() * 50 + 40);
  }, []);

  const colorStyles = {
    // ... same as before
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      text: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      shadow: 'shadow-blue-500/10'
    },
    indigo: {
      gradient: 'from-indigo-500 to-indigo-600',
      text: 'text-indigo-600',
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      shadow: 'shadow-indigo-500/10'
    },
    green: {
      gradient: 'from-emerald-500 to-emerald-600',
      text: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      shadow: 'shadow-emerald-500/10'
    },
    emerald: {
      gradient: 'from-emerald-500 to-emerald-600',
      text: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      shadow: 'shadow-emerald-500/10'
    },
    rose: {
      gradient: 'from-rose-500 to-rose-600',
      text: 'text-rose-600',
      bg: 'bg-rose-50',
      border: 'border-rose-100',
      shadow: 'shadow-rose-500/10'
    },
    orange: {
      gradient: 'from-orange-500 to-orange-600',
      text: 'text-orange-600',
      bg: 'bg-orange-50',
      border: 'border-orange-100',
      shadow: 'shadow-orange-500/10'
    },
  };

  const style = colorStyles[color];

  if (isListView) {
    return (
      <motion.div
        whileHover={{ x: 5 }}
        className="p-4 rounded-3xl bg-white border border-gray-100 shadow-[0_8px_25px_-10px_rgba(0,0,0,0.05)] transition-all flex items-center justify-between relative overflow-hidden group"
      >
        <div className="flex items-center gap-6">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${style.bg} ${style.text} flex-shrink-0`}>
            {icon}
          </div>
          <div className="flex flex-col">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{title}</h3>
            <p className="text-xl font-black text-gray-900 tracking-tight">{value}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:block w-32 h-1 bg-gray-50 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${randomWidth}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className={`h-full bg-gradient-to-r ${style.gradient}`} 
            />
          </div>
          
          <div className="flex flex-col items-end">
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black ${isPositive ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'}`}>
              {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {isPositive ? '+' : '-'}{Math.abs(change)}%
            </div>
            <span className="text-[9px] font-bold text-gray-300 tracking-wide uppercase mt-1">last month</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`p-6 rounded-[2rem] bg-white border border-gray-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between h-full relative overflow-hidden group`}
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        {icon}
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${style.bg} ${style.text}`}>
          {icon}
        </div>
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">{title}</h3>
          <p className="text-2xl font-black text-gray-900 tracking-tight">{value}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black ${isPositive ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'}`}>
          {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {isPositive ? '+' : '-'}{Math.abs(change)}%
        </div>
        <span className="text-[10px] font-bold text-gray-400 tracking-wide uppercase">vs last month</span>
      </div>
      
      {/* Decorative Sparkline Simulation */}
      <div className="mt-4 h-1 w-full bg-gray-50 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${randomWidth}%` }}
          transition={{ duration: 1, delay: 0.2 }}
          className={`h-full bg-gradient-to-r ${style.gradient}`} 
        />
      </div>
    </motion.div>
  );
};

export default AnalyticsCard;
