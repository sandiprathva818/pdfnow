'use client';

import React from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import AnalyticsCard from '@/components/AnalyticsCard';
import { motion } from 'framer-motion';
import { FileText, Save, Clock, Sparkles, ArrowRight, Download, Trash2, LayoutGrid, List } from 'lucide-react';
import Link from 'next/link';
import ModernModal from '@/components/ModernModal';

const UserDashboard = () => {
  const [history, setHistory] = React.useState([
    { id: 1, name: 'Financial_Report_Q4.pdf', type: 'Merge PDF', size: '2.4 MB', date: 'Oct 24, 2026', status: 'Completed' },
    { id: 2, name: 'Resume_Draft_v2.docx', type: 'PDF to Word', size: '1.1 MB', date: 'Oct 23, 2026', status: 'Completed' },
    { id: 3, name: 'Scanned_Receipts.zip', type: 'Split PDF', size: '840 KB', date: 'Oct 22, 2026', status: 'Completed' },
    { id: 4, name: 'Legal_Contract_Final.pdf', type: 'Lock PDF', size: '5.2 MB', date: 'Oct 21, 2026', status: 'Completed' },
  ]);

  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  
  // Modal State
  const [modalConfig, setModalConfig] = React.useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info' as 'info' | 'danger' | 'success',
    onConfirm: undefined as (() => void) | undefined,
    icon: undefined as React.ReactNode | undefined,
  });

  const stats = [
    { title: 'Files Processed', value: '142', change: 24.8, isPositive: true, icon: <FileText size={24} />, color: 'blue' as const },
    { title: 'Storage Saved', value: '1.2 GB', change: 15.2, isPositive: true, icon: <Save size={24} />, color: 'indigo' as const },
    { title: 'Active Tools', value: '12', change: 5.4, isPositive: true, icon: <LayoutGrid size={24} />, color: 'orange' as const },
    { title: 'Time Saved', value: '4.5 hrs', change: 10.1, isPositive: true, icon: <Clock size={24} />, color: 'green' as const },
  ];

  const handleClearHistory = () => {
    setModalConfig({
      isOpen: true,
      title: 'Clear History',
      message: 'Are you sure you want to permanently clear all your activity history? This action cannot be undone.',
      type: 'danger',
      onConfirm: () => setHistory([]),
      icon: undefined,
    });
  };

  const handleDelete = (id: number) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Activity',
      message: 'Do you want to remove this record from your dashboard?',
      type: 'danger',
      onConfirm: () => setHistory(prev => prev.filter(item => item.id !== id)),
      icon: undefined,
    });
  };

  const handleDownload = (name: string) => {
    setModalConfig({
      isOpen: true,
      title: 'Download Started',
      message: `Preparing ${name} for download... Your file will be ready in a moment.`,
      type: 'success',
      onConfirm: undefined,
      icon: <Download size={32} />,
    });
  };

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      const moreItems = [
        { id: Date.now(), name: 'Project_Scope_v1.pdf', type: 'Compress PDF', size: '4.2 MB', date: 'Oct 20, 2026', status: 'Completed' },
        { id: Date.now() + 1, name: 'Invoices_October.zip', type: 'Merge PDF', size: '12.4 MB', date: 'Oct 19, 2026', status: 'Completed' },
      ];
      setHistory(prev => [...prev, ...moreItems]);
      setIsLoadingMore(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <DashboardNavbar role="user" />
      
      <main className="p-8 max-w-[1400px] mx-auto space-y-10">
        <ModernModal
          isOpen={modalConfig.isOpen}
          onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
          onConfirm={modalConfig.onConfirm}
          title={modalConfig.title}
          message={modalConfig.message}
          type={modalConfig.type}
          confirmText={modalConfig.type === 'danger' ? 'Delete' : 'OK'}
          icon={modalConfig.icon}
        />
        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-4 border-b border-gray-100">
           <div className="relative">
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-blue-100/50 blur-2xl rounded-full" />
              <h1 className="text-4xl font-black text-gray-900 tracking-tight relative">
                Hello, <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Sandip</span>
              </h1>
              <p className="text-gray-500 font-medium mt-1">Here's your personal PDF insight summary</p>
           </div>
           
           <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex gap-1">
                 <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-gray-50 text-primary-blue shadow-inner' : 'text-gray-400 hover:bg-gray-50'}`}
                 >
                   <LayoutGrid size={20} />
                 </button>
                 <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-xl transition-all ${viewMode === 'list' ? 'bg-gray-50 text-primary-blue shadow-inner' : 'text-gray-400 hover:bg-gray-50'}`}
                 >
                   <List size={20} />
                 </button>
              </div>
              <Link href="/" className="btn btn-primary px-8 py-3 text-sm flex items-center gap-2 group shadow-xl shadow-blue-500/20">
                 Start a new tool <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
           </div>
        </section>

        {/* Stats Grid */}
        <section className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" : "flex flex-col gap-4"}>
          {stats.map((stat, i) => (
            <AnalyticsCard key={i} {...stat} isListView={viewMode === 'list'} />
          ))}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Recent Activity Table */}
           <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between mb-10">
                 <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none mb-2">Recent Activity</h2>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">History of your processed files</p>
                 </div>
                 <button 
                  onClick={handleClearHistory}
                  className="text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-primary-blue transition-colors disabled:opacity-30"
                  disabled={history.length === 0}
                 >
                   Clear History
                 </button>
              </div>

              <div className="space-y-4">
                 {history.length === 0 ? (
                    <div className="py-20 text-center">
                       <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Clock className="text-gray-300" size={32} />
                       </div>
                       <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No activity found</p>
                    </div>
                 ) : (
                    history.map((item, i) => (
                      <motion.div 
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        layout
                        className="group flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-3xl hover:bg-gray-50/80 transition-all border border-transparent hover:border-gray-100"
                      >
                         <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center text-primary-blue group-hover:scale-110 transition-transform">
                               <FileText size={22} />
                            </div>
                            <div>
                               <h4 className="font-black text-gray-900 leading-tight mb-1">{item.name}</h4>
                               <div className="flex items-center gap-3 text-xs font-bold text-gray-400">
                                  <span>{item.type}</span>
                                  <div className="w-1 h-1 bg-gray-200 rounded-full" />
                                  <span>{item.size}</span>
                                  <div className="w-1 h-1 bg-gray-200 rounded-full" />
                                  <span>{item.date}</span>
                               </div>
                            </div>
                         </div>
                         
                         <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => handleDownload(item.name)}
                              className="p-2.5 text-gray-400 hover:text-primary-blue hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-gray-100"
                            >
                               <Download size={18} />
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id)}
                              className="p-2.5 text-gray-400 hover:text-rose-500 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-gray-100"
                            >
                               <Trash2 size={18} />
                            </button>
                         </div>
                      </motion.div>
                    ))
                 )}
              </div>
              
              <button 
                onClick={handleLoadMore}
                disabled={isLoadingMore || history.length === 0}
                className="mt-10 w-full py-4 bg-gray-50/50 hover:bg-gray-50 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 transition-all border border-dashed border-gray-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                 {isLoadingMore ? (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                 ) : null}
                 {isLoadingMore ? 'Loading...' : 'Load more activity'}
              </button>
           </div>

           {/* User Sidebar Info */}
           <div className="space-y-8">
            </div>
        </section>
      </main>
    </div>
  );
};

export default UserDashboard;
