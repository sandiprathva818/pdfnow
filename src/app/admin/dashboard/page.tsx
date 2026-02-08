'use client';

import React, { useState } from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import AnalyticsCard from '@/components/AnalyticsCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, FileText, Activity, ArrowUpRight, Shield, Database, Globe, Loader2, CheckCircle2, Download, Terminal } from 'lucide-react';
import Link from 'next/link';

const AdminDashboard = () => {
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditStep, setAuditStep] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [activities, setActivities] = useState([
    { name: 'Alex Thompson', email: 'alex@example.com', tool: 'Merge PDF', time: 'Just now', status: 'completed' },
    { name: 'Sarah Chen', email: 'sarah.c@company.io', tool: 'PDF to Word', time: '15 mins ago', status: 'completed' },
    { name: 'Michael Ross', email: 'mike@firm.net', tool: 'Lock PDF', time: '45 mins ago', status: 'failed' },
    { name: 'Elena Gilbert', email: 'elena@vamp.org', tool: 'Split PDF', time: '1 hour ago', status: 'completed' },
  ]);

  // Live Activity Simulation
  React.useEffect(() => {
    const interval = setInterval(() => {
      const names = ['John Doe', 'Emma Wilson', 'David Miller', 'Sophia Garica', 'James Anderson'];
      const tools = ['Merge PDF', 'PDF to Word', 'Compress PDF', 'Rotate PDF', 'Split PDF', 'OCR PDF'];
      
      const newActivity = {
        name: names[Math.floor(Math.random() * names.length)],
        email: 'user@example.com',
        tool: tools[Math.floor(Math.random() * tools.length)],
        time: 'Just now',
        status: Math.random() > 0.1 ? 'completed' : 'failed'
      };

      setActivities(prev => [newActivity, ...prev].slice(0, 10));
    }, 12000); // New activity every 12 seconds

    return () => clearInterval(interval);
  }, []);
  const stats = [
    { title: 'Total Users', value: '12,482', change: 12.5, isPositive: true, icon: <Users size={24} />, color: 'blue' as const },
    { title: 'PDFs Processed', value: '84,291', change: 8.2, isPositive: true, icon: <FileText size={24} />, color: 'indigo' as const },
    { title: 'Active Sessions', value: '1,204', change: 4.1, isPositive: true, icon: <Activity size={24} />, color: 'emerald' as const },
    { title: 'System Health', value: '99.9%', change: 0.1, isPositive: true, icon: <Globe size={24} />, color: 'rose' as const },
  ];


  const handleAction = (message: string) => {
    setShowNotification({ message, type: 'success' });
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleExport = () => {
    handleAction('Preparing system data export...');
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8,User,Action,Time,Status\nAlex Thompson,Merge PDF,2 mins ago,completed\nSarah Chen,PDF to Word,15 mins ago,completed";
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "pdfnow_analytics_2026.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      handleAction('Data exported successfully!');
    }, 1500);
  };

  const openTerminal = () => {
    setIsTerminalOpen(true);
    setTerminalLogs(['> Initializing PDFNow System Terminal v2.4...', '> Establishing secure connection to master node...', '> Fetching real-time event stream...']);
    
    let count = 0;
    const interval = setInterval(() => {
      const mockEvents = [
        `[INFO] User ${Math.floor(Math.random() * 1000)} initiated Merge PDF`,
        `[AUTH] Successful login from 192.168.1.${Math.floor(Math.random() * 255)}`,
        `[SYSTEM] Worker thread ${Math.floor(Math.random() * 8)} status: OPTIMAL`,
        `[SECURITY] Blocked suspicious request from IP 45.12.89.2`,
        `[DISK] Autoscaling storage for bucket: processed_pdfs`,
        `[API] Endpoint /v1/convert responded with 200 OK`
      ];
      setTerminalLogs(prev => [...prev.slice(-15), `> ${new Date().toLocaleTimeString()} ${mockEvents[Math.floor(Math.random() * mockEvents.length)]}`]);
      count++;
      if (count > 20) clearInterval(interval);
    }, 1000);
  };

  const startAudit = () => {
    setIsAuditing(true);
    const steps = [
      'Initializing system scan...',
      'Checking SSL certificates...',
      'Analysing firewall logs...',
      'Scanning for vulnerabilities...',
      'Encryption verification...',
      'Audit Complete. 0 threats found.'
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setAuditStep(step);
        if (index === steps.length - 1) {
          setTimeout(() => {
            setIsAuditing(false);
            setAuditStep(null);
            handleAction('Full system audit completed successfully.');
          }, 1500);
        }
      }, index * 800);
    });
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <DashboardNavbar role="admin" />
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-10 left-1/2 z-[150] bg-gray-900/95 text-white px-8 py-5 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] border border-white/20 flex items-center gap-4 backdrop-blur-2xl ring-4 ring-blue-500/10"
          >
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 size={20} className="text-green-400" />
            </div>
            <span className="text-base font-black tracking-tight">{showNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terminal Overlay */}
      <AnimatePresence>
        {isTerminalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
            onClick={() => setIsTerminalOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-3xl bg-gray-900 rounded-[2rem] border border-white/10 shadow-3xl overflow-hidden flex flex-col h-[600px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 bg-gray-800/50 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-2">System Terminal - pdfnow-master-01</span>
                </div>
                <button 
                  onClick={() => setIsTerminalOpen(false)}
                  className="text-gray-500 hover:text-white transition-colors"
                >
                  <Activity size={18} />
                </button>
              </div>
              <div className="flex-1 p-6 font-mono text-[12px] text-emerald-400/90 overflow-y-auto space-y-2 selection:bg-emerald-500/20">
                {terminalLogs.map((log, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i}
                  >
                    {log}
                  </motion.div>
                ))}
                <div className="animate-pulse inline-block w-2 h-4 bg-emerald-500 ml-1" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <main className="p-8 max-w-[1400px] mx-auto space-y-10">
        {/* Header Section */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2 border-b border-gray-100">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Analytics</h1>
            <p className="text-gray-500 font-medium">Real-time overview of PDFNow network performance</p>
          </div>
          <div className="flex gap-3">
             <motion.button 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleExport}
               className="px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-900 hover:text-primary-blue hover:border-blue-100 transition-all shadow-sm flex items-center gap-2"
             >
               <Download size={14} className="text-blue-500" />
               Export Data
             </motion.button>
             <motion.button 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={openTerminal}
               className="px-5 py-2.5 bg-primary-blue text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
             >
               <Terminal size={14} />
               System Logs
             </motion.button>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <AnalyticsCard key={i} {...stat} />
          ))}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tool Usage Trends */}
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)] relative overflow-hidden group">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">Processing Trends</h2>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Efficiency over time</p>
              </div>
              <div className="flex gap-2">
                {['24h', '7d', '30d'].map(t => (
                  <button key={t} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${t === '7d' ? 'bg-primary-blue text-white shadow-lg shadow-blue-500/10' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Mock Chart Area */}
            <div className="h-64 flex items-end gap-2 px-2">
               {[40, 65, 55, 80, 95, 70, 90, 85, 60, 75, 50, 65].map((val, i) => (
                 <motion.div 
                   key={i}
                   initial={{ height: 0 }}
                   animate={{ height: `${val}%` }}
                   whileHover={{ scaleY: 1.05, filter: 'brightness(1.1)' }}
                   transition={{ duration: 0.8, delay: i * 0.05 }}
                   className={`flex-1 rounded-t-lg transition-all relative group/bar ${i === 6 ? 'bg-primary-blue shadow-lg shadow-blue-500/20' : 'bg-gray-100/80 hover:bg-blue-200'}`}
                 >
                   <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                     {Math.floor(val * 1234).toLocaleString('en-US')} ops
                   </div>
                 </motion.div>
               ))}
            </div>
            <div className="flex justify-between mt-4 px-2 text-[10px] font-bold text-gray-300 uppercase tracking-widest">
               <span>Mon</span>
               <span>Tue</span>
               <span>Wed</span>
               <span>Thu</span>
               <span>Fri</span>
               <span>Sat</span>
               <span>Sun</span>
            </div>
          </div>

          {/* Quick Actions / System Status */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 blur-3xl rounded-full" />
               <h3 className="text-lg font-black tracking-tight mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={20} className="text-blue-400" />
                    Global Security
                  </div>
                  {isAuditing && <Loader2 size={16} className="animate-spin text-blue-400" />}
               </h3>
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-gray-400">SSL Status</span>
                     <span className="text-[10px] font-black uppercase bg-green-500/10 text-green-400 px-2 py-0.5 rounded-md border border-green-500/20">Encrypted</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-gray-400">Threat Detection</span>
                     <span className="text-[10px] font-black uppercase text-blue-400">
                        {isAuditing ? 'Scanning...' : 'No active threats'}
                     </span>
                  </div>
               </div>
               
               <div className="relative mt-8">
                  <AnimatePresence mode="wait">
                    {isAuditing ? (
                      <motion.div 
                        key="auditing"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 text-center"
                      >
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 animate-pulse">
                          {auditStep}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.button 
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.2)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={startAudit}
                        className="w-full py-3 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/10"
                      >
                        Full Audit
                      </motion.button>
                    )}
                  </AnimatePresence>
               </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)]">
               <h3 className="text-sm font-black text-gray-900 tracking-tight mb-4 flex items-center gap-2 uppercase tracking-widest">
                 <Database size={16} className="text-indigo-500" />
                 Server Load
               </h3>
               <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                       <span className="text-gray-400">Compute (CPU)</span>
                       <span className="text-indigo-600">42%</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500 w-[42%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                       <span className="text-gray-400">Memory (RAM)</span>
                       <span className="text-blue-600">68%</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-500 w-[68%]" />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* User Activity Table Mock */}
        <section className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between mb-8">
               <h2 className="text-xl font-black text-gray-900 tracking-tight">Live Activity</h2>
               <div className="flex items-center gap-4">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        setActivities([]);
                        handleAction('Activity log cleared successfully.');
                    }}
                    className="text-xs font-bold text-rose-500 hover:text-rose-600 uppercase tracking-widest flex items-center gap-1 transition-colors"
                  >
                     Clear Log
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAction('Loading full activity history...')}
                    className="text-xs font-bold text-primary-blue hover:underline uppercase tracking-widest flex items-center gap-1"
                  >
                     View All <ArrowUpRight size={14} />
                  </motion.button>
               </div>
            </div>

           <div className="overflow-x-auto">
              <table className="w-full">
                 <thead>
                    <tr className="text-left border-b border-gray-50">
                       <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">User</th>
                       <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">Action</th>
                       <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">Time</th>
                       <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">Status</th>
                    </tr>
                 </thead>
                  <tbody className="divide-y divide-gray-50">
                    <AnimatePresence mode="popLayout">
                     {activities.length > 0 ? (
                       activities.map((user, i) => (
                        <motion.tr 
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          key={`${user.email}-${i}`} 
                          className="hover:bg-gray-50/50 transition-colors group"
                        >
                           <td className="py-5 px-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-black text-primary-blue text-xs uppercase">
                                    {user.name[0]}
                                 </div>
                                 <div>
                                    <p className="text-sm font-black text-gray-900 leading-none mb-1">{user.name}</p>
                                    <p className="text-xs font-bold text-gray-400">{user.email}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="py-5 px-4 font-bold text-gray-600 text-sm">{user.tool}</td>
                           <td className="py-5 px-4 text-xs font-bold text-gray-400">{user.time}</td>
                           <td className="py-5 px-4">
                              <div className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase ${user.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'}`}>
                                 {user.status}
                              </div>
                           </td>
                        </motion.tr>
                     ))
                    ) : (
                      <motion.tr 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center"
                      >
                        <td colSpan={4} className="py-20">
                          <div className="flex flex-col items-center gap-3">
                            <Activity size={40} className="text-gray-200" />
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No recent activity detected</p>
                          </div>
                        </td>
                      </motion.tr>
                    )}
                    </AnimatePresence>
                  </tbody>
              </table>
           </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
