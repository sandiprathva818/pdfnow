'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, ArrowRight, RefreshCw, CheckCircle2, 
  Unlock, Shield, Files, ChevronLeft, ChevronRight, 
  ZoomIn, ZoomOut, Eye, EyeOff, Lock
} from 'lucide-react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import PDFProcessor from '@/lib/pdf-processor';
import PDFPage from '@/components/PDFPage';
import ToolPageLayout from '@/components/ToolPageLayout';
import FileUpload from '@/components/FileUpload';
import { TOOLS } from '@/lib/tools';

const UnlockPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  
  // PDF State
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [pageDimensions, setPageDimensions] = useState<{width: number, height: number}[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Options
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const toolInfo = TOOLS.find((t: any) => t.id === 'unlock-pdf')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    
    const selectedFile = newFiles[0];
    const pdfFile: PDFFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: selectedFile.name,
      size: selectedFile.size,
      lastModified: new Date(selectedFile.lastModified),
      file: selectedFile,
    };
    
    setFile(pdfFile);
    setUnlocked(false);
    setProcessedFile(null);
  };

  const loadAndGenerateThumbnails = async (pdfBlob: Blob) => {
    try {
      const processor = PDFProcessor.getInstance();
      const pdf = await processor.loadPDF(new File([pdfBlob], file?.name || 'document.pdf', { type: 'application/pdf' }));
      setPdfDoc(pdf);
      setTotalPages(pdf.numPages);
      
      const dimensions = [];
      const thumbUrls: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.0 });
        dimensions.push({ width: viewport.width, height: viewport.height });
        
        if (i <= 30) {
          const url = await processor.pageToImage(pdf, i, 'png', 0.5);
          thumbUrls.push(url);
        }
      }
      setPageDimensions(dimensions);
      setThumbnails(thumbUrls);
    } catch (error) {
      console.error('Error processing PDF:', error);
    }
  };

  useEffect(() => {
    if (!scrollContainerRef.current || totalPages === 0 || !unlocked) return;

    const options = {
      root: scrollContainerRef.current,
      rootMargin: '0px',
      threshold: 0.5
    };

    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const pageIndex = parseInt(entry.target.id.split('-').pop() || '0');
          setCurrentPage(pageIndex + 1);
        }
      });
    };

    observerRef.current = new IntersectionObserver(handleIntersect, options);
    
    const pageElements = scrollContainerRef.current.querySelectorAll('[id^="pdf-page-"]');
    pageElements.forEach(el => observerRef.current?.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [totalPages, unlocked]);

  const handleUnlock = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const unlockedBlob = await processor.unlockPDF(file.file, password);
      const unlockedFile = new File([unlockedBlob], `unlocked_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: unlockedFile.name,
        size: unlockedFile.size,
        lastModified: new Date(unlockedFile.lastModified),
        file: unlockedFile as any,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
      setUnlocked(true);
      await loadAndGenerateThumbnails(unlockedBlob);
    } catch (error: any) {
      console.error('Error unlocking PDF:', error);
      alert(error.message || 'Failed to unlock PDF. Is the password correct?'); 
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedFile) return;
    const url = URL.createObjectURL(processedFile.file);
    const link = document.createElement('a');
    link.href = url;
    link.download = processedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFile(null);
    setProcessedFile(null);
    setPdfDoc(null);
    setThumbnails([]);
    setTotalPages(0);
    setPassword('');
    setUnlocked(false);
  };

  const scrollToPage = (index: number) => {
    const element = document.getElementById(`pdf-page-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
      fullWidth={unlocked}
    >
      <div className="max-w-7xl mx-auto">
        {!unlocked ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden"
              >
                <div className="p-12">
                   <FileUpload 
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                   />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden p-12 text-center relative"
              >
                 <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-rose-500 to-orange-500" />
                 
                 <div className="w-24 h-24 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                    <Lock className="w-10 h-10 text-rose-500" />
                 </div>

                 <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">Locked Document</h2>
                 <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-10">{file.name}</p>

                 <div className="max-w-sm mx-auto space-y-6">
                    <div className="space-y-2 text-left">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Enter Password</label>
                       <div className="relative group">
                          <input 
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-gray-50 border border-transparent rounded-2xl px-6 py-5 text-sm font-bold text-gray-900 outline-none focus:bg-white focus:border-rose-100 focus:ring-4 focus:ring-rose-500/5 transition-all"
                            placeholder="Type password here..."
                            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                          />
                          <button 
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 hover:text-rose-500 transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                       </div>
                    </div>

                    <div className="flex flex-col gap-4 pt-4">
                       <button
                         onClick={handleUnlock}
                         disabled={processing || !password}
                         className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-gray-200 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                       >
                         {processing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Unlock className="w-5 h-5" />}
                         {processing ? 'Unlocking...' : 'Unlock Now'}
                       </button>
                       <button 
                         onClick={handleReset}
                         className="text-[10px] font-black text-gray-400 hover:text-gray-600 uppercase tracking-[0.2em] transition-all"
                       >
                         Choose different file
                       </button>
                    </div>
                 </div>

                 <div className="mt-12 pt-12 border-t border-gray-50 grid grid-cols-2 gap-8 text-left">
                    <div className="flex gap-4">
                       <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                          <Shield className="w-5 h-5 text-gray-400" />
                       </div>
                       <div>
                          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Secure Tool</h4>
                          <p className="text-[10px] text-gray-400 font-bold leading-relaxed mt-1">Passwords are processed locally and never stored.</p>
                       </div>
                    </div>
                    <div className="flex gap-4">
                       <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-gray-400" />
                       </div>
                       <div>
                          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Full Rights</h4>
                          <p className="text-[10px] text-gray-400 font-bold leading-relaxed mt-1">Unlocking removes all restrictions from the PDF.</p>
                       </div>
                    </div>
                 </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            {/* Pro Header */}
            <div className="h-20 border-b border-gray-100 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md z-20">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-200">
                    <Unlock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-gray-900 uppercase tracking-[0.15em]">Unlocked</h2>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-1">Ready for Download</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                  {file?.name.toUpperCase()}
                </span>
                <button 
                  onClick={handleReset}
                  className="text-[10px] font-black text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-lg transition-all"
                >
                  START OVER
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
              {/* Left Sidebar - Thumbnails */}
              <div className="hidden lg:flex w-56 xl:w-64 bg-gray-50/50 border-r border-gray-100 flex-col overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-3">
                    <Files className="w-4 h-4 text-green-600" />
                    <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Pages</h3>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {thumbnails.map((url, idx) => (
                    <div 
                      key={idx}
                      onClick={() => scrollToPage(idx)}
                      className={`group cursor-pointer transition-all ${currentPage === idx + 1 ? 'ring-2 ring-green-500' : 'hover:ring-2 hover:ring-gray-200'}`}
                    >
                      <div className="bg-white shadow-sm border border-gray-100 rounded-lg overflow-hidden relative aspect-[1/1.4]">
                        <img src={url} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 bg-black/60 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                          {idx + 1}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Center - Viewport */}
              <div 
                ref={scrollContainerRef}
                className="flex-1 bg-[#f3f4f6]/50 overflow-y-auto p-12 flex flex-col items-center gap-12 custom-scrollbar relative"
              >
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const dim = pageDimensions[idx] || { width: 612, height: 792 };
                  const baseWidth = 600;
                  const scale = baseWidth / dim.width;
                  const displayWidth = baseWidth * (zoom / 100);
                  const displayHeight = (dim.height * scale) * (zoom / 100);

                  return (
                    <div 
                      id={`pdf-page-${idx}`}
                      key={idx}
                      className="relative bg-white shadow-2xl transition-all duration-300"
                      style={{ 
                        width: `${displayWidth}px`, 
                        height: `${displayHeight}px`,
                        minHeight: `${displayHeight}px`
                      }}
                    >
                      <PDFPage 
                        pdfDoc={pdfDoc} 
                        pageNumber={idx + 1} 
                        scale={(zoom / 100) * 1.5 * scale}
                        className="w-full h-full"
                      />
                    </div>
                  );
                })}

                {/* Bottom Floating Navigation Toolbar */}
                <div className="sticky bottom-6 left-1/2 -translate-x-1/2 bg-gray-900/90 backdrop-blur-xl text-white px-6 py-3 rounded-2xl flex items-center gap-8 shadow-2xl z-20 transition-all hover:scale-105">
                   <div className="flex items-center gap-4">
                      <button 
                        onClick={() => scrollToPage(Math.max(0, currentPage - 2))}
                        className="p-1 hover:text-green-400 transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <span className="text-[10px] font-black uppercase tracking-widest min-w-[80px] text-center">
                        {currentPage} / {totalPages}
                      </span>
                      <button 
                        onClick={() => scrollToPage(Math.min(totalPages - 1, currentPage))}
                        className="p-1 hover:text-green-400 transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                   </div>
                   <div className="h-4 w-px bg-white/10" />
                   <div className="flex items-center gap-4">
                      <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="p-1 hover:text-green-400">
                         <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-black uppercase tracking-widest min-w-[40px] text-center">
                        {zoom}%
                      </span>
                      <button onClick={() => setZoom(Math.min(200, zoom + 10))} className="p-1 hover:text-green-400">
                         <ZoomIn className="w-4 h-4" />
                      </button>
                   </div>
                </div>
              </div>

              {/* Right Sidebar - Actions */}
              <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <Download className="w-4 h-4 text-green-600" />
                    <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Actions</h3>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                  <div className="bg-green-50 rounded-[2rem] p-8 text-center border border-green-100">
                     <div className="w-20 h-20 bg-green-500 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-200">
                        <CheckCircle2 className="w-10 h-10 text-white" />
                     </div>
                     <h4 className="text-[14px] font-black text-gray-900 uppercase tracking-tighter mb-2">Success!</h4>
                     <p className="text-[10px] text-green-700 font-bold uppercase tracking-widest leading-relaxed">
                        Security has been removed. You can now download the unrestricted version.
                     </p>
                  </div>

                  <div className="space-y-4">
                    <button 
                      onClick={handleDownload}
                      className="w-full bg-green-600 hover:bg-green-700 py-6 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-green-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      <Download className="w-5 h-5" />
                      Download
                    </button>
                    <button 
                      onClick={handleReset}
                      className="w-full bg-gray-900 hover:bg-black py-6 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      Process Another
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default UnlockPDFPage;
