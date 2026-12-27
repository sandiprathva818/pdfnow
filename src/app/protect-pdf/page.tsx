'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, ArrowRight, RefreshCw, CheckCircle2, 
  Lock, Shield, Files, ChevronLeft, ChevronRight, 
  ZoomIn, ZoomOut, ShieldAlert, Eye, EyeOff
} from 'lucide-react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import PDFProcessor from '@/lib/pdf-processor';
import PDFPage from '@/components/PDFPage';
import ToolPageLayout from '@/components/ToolPageLayout';
import FileUpload from '@/components/FileUpload';
import { TOOLS } from '@/lib/tools';

const ProtectPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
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
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toolInfo = TOOLS.find((t: any) => t.id === 'protect-pdf')!;

  const handleFilesSelected = async (newFiles: File[]) => {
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
    await loadAndGenerateThumbnails(selectedFile);
  };

  const loadAndGenerateThumbnails = async (file: File) => {
    try {
      const processor = PDFProcessor.getInstance();
      const pdf = await processor.loadPDF(file);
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
    if (!scrollContainerRef.current || totalPages === 0) return;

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
  }, [totalPages]);

  const handleProtect = async () => {
    if (!file) return;
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (password.length < 3) {
      setErrorMessage('Please enter a password with at least 3 characters.');
      return;
    }
    
    setProcessing(true);
    setErrorMessage(null);
    
    try {
      const processor = PDFProcessor.getInstance();
      const protectedBlob = await processor.protectPDF(file.file, password);
      const protectedFile = new File([protectedBlob], `protected_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: protectedFile.name,
        size: protectedFile.size,
        lastModified: new Date(protectedFile.lastModified),
        file: protectedFile as any,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error: any) {
      console.error('Error protecting PDF:', error);
      setErrorMessage(error?.message || 'Failed to protect PDF. The file might already be restricted.');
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
    setConfirmPassword('');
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
      fullWidth={!!file && !processedFile}
    >
      <div className="max-w-7xl mx-auto">
        {!processedFile ? (
          <div className={`transition-all duration-500 ${file ? 'opacity-100' : 'max-w-3xl mx-auto'}`}>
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
              <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                {/* Workspace Header */}
                <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-white z-20">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center shrink-0">
                      <Shield className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900 leading-tight">Protect PDF</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Password encryption</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 truncate max-w-[160px] sm:max-w-[240px]" title={file.name}>
                      {file.name}
                    </span>
                    <button 
                      type="button"
                      onClick={handleReset}
                      className="text-xs font-medium text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Discard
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
                          <button type="button" onClick={() => setZoom(Math.max(50, zoom - 10))} aria-label="Zoom out" className="p-1 hover:text-slate-300">
                             <ZoomOut className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-medium min-w-[40px] text-center tabular-nums">
                            {zoom}%
                          </span>
                          <button type="button" onClick={() => setZoom(Math.min(200, zoom + 10))} aria-label="Zoom in" className="p-1 hover:text-slate-300">
                             <ZoomIn className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                  </div>

                  {/* Right Sidebar - Protection Settings */}
                  <div className="w-full lg:w-72 xl:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200/80">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-blue-600" />
                        <h3 className="text-xs font-semibold text-slate-800">Security Settings</h3>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                      <div className="bg-blue-50/60 rounded-xl p-3.5 border border-blue-100">
                         <div className="flex items-start gap-2.5">
                            <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-blue-900 leading-relaxed">
                               Set a strong password to encrypt your document. Opening the file will require this password.
                            </p>
                         </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">New Password</label>
                          <div className="relative group">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (errorMessage) setErrorMessage(null);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 pr-10 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                              placeholder="••••••••"
                            />
                            <button 
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Confirm Password</label>
                          <div className="relative group">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={confirmPassword}
                              onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                if (errorMessage) setErrorMessage(null);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                              placeholder="••••••••"
                            />
                          </div>
                          {password && confirmPassword && password !== confirmPassword && (
                            <p className="text-xs text-rose-600 font-medium px-1">Passwords do not match</p>
                          )}
                          {errorMessage && (
                            <p className="text-xs text-rose-600 font-medium bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                              {errorMessage}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-6 border-t border-gray-50 space-y-4">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Applied Permissions</label>
                        <ul className="space-y-2">
                           {[
                             'Require password to open',
                             'Restrict content copying',
                             'Restrict core editing',
                             'Standard Resolution printing'
                           ].map((item, i) => (
                             <li key={i} className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
                               <CheckCircle2 className="w-3 h-3 text-green-500" />
                               {item}
                             </li>
                           ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-5 border-t border-slate-100 bg-slate-50/50">
                      <button 
                        type="button"
                        onClick={handleProtect}
                        disabled={processing || !password || password !== confirmPassword}
                        className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                      >
                        {processing ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            Protect PDF
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl mx-auto animate-fade-in text-center">
            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-10 border border-slate-200/80">
              <div className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Lock size={26} className="text-blue-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                PDF Protected
              </h2>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                Your PDF is now encrypted. Opening this file will require your password.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download Protected PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Protect Another File
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default ProtectPDFPage;
