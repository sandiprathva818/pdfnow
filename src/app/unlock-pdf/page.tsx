'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, ArrowRight, RefreshCw, CheckCircle2, 
  Unlock, Shield, Files, ChevronLeft, ChevronRight, 
  ZoomIn, ZoomOut, Eye, EyeOff, Lock, AlertCircle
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setErrorMessage(null);
    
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
      setErrorMessage(error?.message || 'Incorrect password or unsupported encryption. Please try again.');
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
    setErrorMessage(null);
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
          <div className="max-w-2xl mx-auto">
            {!file ? (
              <motion.div 
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden p-5 sm:p-8"
              >
                <FileUpload 
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                />
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg mx-auto bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 sm:p-8"
              >
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-5 h-5 text-rose-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">Locked Document</h2>
                  <p className="text-xs text-slate-500 mt-1 truncate max-w-xs mx-auto" title={file.name}>
                    {file.name}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="unlock-password" className="block text-xs font-medium text-slate-700">
                      Document Password
                    </label>
                    <div className="relative">
                      <input 
                        id="unlock-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 pr-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                        placeholder="Enter PDF password..."
                        onKeyDown={(e) => e.key === 'Enter' && password && !processing && handleUnlock()}
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {errorMessage && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 text-left">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleUnlock}
                      disabled={processing || !password}
                      className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                    >
                      {processing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
                      {processing ? 'Unlocking PDF...' : 'Unlock PDF'}
                    </button>
                    <button 
                      type="button"
                      onClick={handleReset}
                      className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      Choose a different file
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-slate-50 border border-slate-200/70 rounded-lg flex items-center justify-center shrink-0">
                      <Shield className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800">Local Processing</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">Passwords stay in your browser and are never stored.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-slate-50 border border-slate-200/70 rounded-lg flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800">Full Access</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">Removes password protection and restrictions.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            {/* Workspace Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-white z-20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center shrink-0">
                  <Unlock className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 leading-tight">Unlocked Document</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Ready for download</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className="text-xs font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 truncate max-w-[160px] sm:max-w-[240px]"
                  title={file?.name}
                >
                  {file?.name}
                </span>
                <button 
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Start over
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
              {/* Left Sidebar - Thumbnails */}
              <div className="hidden lg:flex w-52 xl:w-60 bg-slate-50/70 border-r border-slate-200/80 flex-col overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200/80 bg-white">
                  <div className="flex items-center gap-2">
                    <Files className="w-4 h-4 text-slate-500" />
                    <h3 className="text-xs font-semibold text-slate-800">Pages ({totalPages})</h3>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                  {thumbnails.map((url, idx) => (
                    <div 
                      key={idx}
                      onClick={() => scrollToPage(idx)}
                      className={`group cursor-pointer rounded-lg transition-all ${currentPage === idx + 1 ? 'ring-2 ring-slate-900' : 'hover:ring-2 hover:ring-slate-300'}`}
                    >
                      <div className="bg-white shadow-sm border border-slate-200/80 rounded-lg overflow-hidden relative aspect-[1/1.4]">
                        <img src={url} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 bg-slate-900/75 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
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
                className="flex-1 bg-slate-100/70 overflow-auto p-4 sm:p-8 flex flex-col items-center gap-6 custom-scrollbar relative min-h-[380px]"
              >
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const dim = pageDimensions[idx] || { width: 612, height: 792 };
                  const baseWidth = 560;
                  const scale = baseWidth / dim.width;
                  const displayWidth = baseWidth * (zoom / 100);
                  const displayHeight = (dim.height * scale) * (zoom / 100);

                  return (
                    <div 
                      id={`pdf-page-${idx}`}
                      key={idx}
                      className="relative bg-white shadow-md border border-slate-200/60 transition-all duration-200 shrink-0"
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
                <div className="sticky bottom-3 self-center bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-xl flex items-center gap-4 shadow-lg z-20">
                   <div className="flex items-center gap-2">
                      <button 
                        type="button"
                        onClick={() => scrollToPage(Math.max(0, currentPage - 2))}
                        aria-label="Previous page"
                        className="p-1 hover:text-slate-300 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-medium min-w-[52px] text-center tabular-nums">
                        {currentPage} / {totalPages}
                      </span>
                      <button 
                        type="button"
                        onClick={() => scrollToPage(Math.min(totalPages - 1, currentPage))}
                        aria-label="Next page"
                        className="p-1 hover:text-slate-300 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                   </div>
                   <div className="h-4 w-px bg-white/15" />
                   <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setZoom(Math.max(50, zoom - 10))}
                        aria-label="Zoom out"
                        className="p-1 hover:text-slate-300 transition-colors"
                      >
                         <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-medium min-w-[40px] text-center tabular-nums">
                        {zoom}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        aria-label="Zoom in"
                        className="p-1 hover:text-slate-300 transition-colors"
                      >
                         <ZoomIn className="w-4 h-4" />
                      </button>
                   </div>
                </div>
              </div>

              {/* Right Sidebar - Actions */}
              <div className="w-full lg:w-72 xl:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-slate-600" />
                    <h3 className="text-xs font-semibold text-slate-800">Actions</h3>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                  <div className="bg-emerald-50/70 rounded-xl p-5 text-center border border-emerald-200/80">
                     <div className="w-11 h-11 bg-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                     </div>
                     <h4 className="text-sm font-semibold text-slate-900 mb-1">Unlocked Successfully</h4>
                     <p className="text-xs text-emerald-800 leading-relaxed">
                        Password and restrictions have been removed. Your PDF is ready to download.
                     </p>
                  </div>

                  <div className="space-y-2.5">
                    <button 
                      type="button"
                      onClick={handleDownload}
                      className="w-full bg-slate-900 hover:bg-slate-800 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download PDF
                    </button>
                    <button 
                      type="button"
                      onClick={handleReset}
                      className="w-full bg-white hover:bg-slate-50 border border-slate-200 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-700 transition-colors flex items-center justify-center gap-2"
                    >
                      Process Another File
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
