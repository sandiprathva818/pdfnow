'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, ArrowRight, RefreshCw, CheckCircle2, 
  Hash, Settings2, Files, ChevronLeft, ChevronRight, 
  ZoomIn, ZoomOut, FileText
} from 'lucide-react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import PDFProcessor from '@/lib/pdf-processor';
import PDFPage from '@/components/PDFPage';
import ToolPageLayout from '@/components/ToolPageLayout';
import FileUpload from '@/components/FileUpload';
import { TOOLS } from '@/lib/tools';

const AddPageNumbersPage: React.FC = () => {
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
  const [position, setPosition] = useState<'top' | 'bottom' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'>('bottom');
  const [startPage, setStartPage] = useState(1);
  const [format, setFormat] = useState('Page {n}');

  const toolInfo = TOOLS.find((t: any) => t.id === 'add-page-numbers')!;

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

  const handleAddNumbers = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const numberedBlob = await processor.addPageNumbers(file.file, {
        position,
        startPage,
        format,
        fontSize: 12,
      });
      const numberedFile = new File([numberedBlob], `numbered_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: numberedFile.name,
        size: numberedFile.size,
        lastModified: new Date(numberedFile.lastModified),
        file: numberedFile as any,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error adding page numbers:', error);
      alert('Failed to add page numbers. The PDF might be protected.'); 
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
  };

  const scrollToPage = (index: number) => {
    const element = document.getElementById(`pdf-page-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const positions = [
    { id: 'topLeft', label: 'Top Left' },
    { id: 'top', label: 'Top Center' },
    { id: 'topRight', label: 'Top Right' },
    { id: 'bottomLeft', label: 'Bottom Left' },
    { id: 'bottom', label: 'Bottom Center' },
    { id: 'bottomRight', label: 'Bottom Right' },
  ];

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
              <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                {/* Pro Header */}
                <div className="h-20 border-b border-gray-100 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md z-20">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                        <Hash className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-sm font-black text-gray-900 uppercase tracking-[0.15em]">Add Numbers</h2>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-1">Professional Suite</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                      {file.name.toUpperCase()}
                    </span>
                    <button 
                      onClick={handleReset}
                      className="text-[10px] font-black text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-lg transition-all"
                    >
                      DISCARD
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                  {/* Left Sidebar - Thumbnails */}
                  <div className="hidden lg:flex w-56 xl:w-64 bg-gray-50/50 border-r border-gray-100 flex-col overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-white">
                      <div className="flex items-center gap-3">
                        <Files className="w-4 h-4 text-blue-600" />
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Pages</h3>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                      {thumbnails.map((url, idx) => (
                        <div 
                          key={idx}
                          onClick={() => scrollToPage(idx)}
                          className={`group cursor-pointer transition-all ${currentPage === idx + 1 ? 'ring-2 ring-blue-500' : 'hover:ring-2 hover:ring-gray-200'}`}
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

                          {/* Numerical Position Indicator Overlay */}
                          <div className={`absolute pointer-events-none transition-all duration-500 z-10 ${
                            position === 'top' ? 'top-4 left-1/2 -translate-x-1/2' :
                            position === 'bottom' ? 'bottom-4 left-1/2 -translate-x-1/2' :
                            position === 'topLeft' ? 'top-4 left-4' :
                            position === 'topRight' ? 'top-4 right-4' :
                            position === 'bottomLeft' ? 'bottom-4 left-4' :
                            'bottom-4 right-4'
                          }`}>
                            <div className="bg-blue-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-xl shadow-blue-500/40 flex items-center gap-2 border-2 border-white animate-bounce-subtle">
                              <Hash className="w-3 h-3" />
                              {format.replace('{n}', (idx + startPage).toString())}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Bottom Floating Navigation Toolbar */}
                    <div className="sticky bottom-6 left-1/2 -translate-x-1/2 bg-gray-900/90 backdrop-blur-xl text-white px-6 py-3 rounded-2xl flex items-center gap-8 shadow-2xl z-20 transition-all hover:scale-105">
                       <div className="flex items-center gap-4">
                          <button 
                            onClick={() => scrollToPage(Math.max(0, currentPage - 2))}
                            className="p-1 hover:text-blue-400 transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <span className="text-[10px] font-black uppercase tracking-widest min-w-[80px] text-center">
                            {currentPage} / {totalPages}
                          </span>
                          <button 
                            onClick={() => scrollToPage(Math.min(totalPages - 1, currentPage))}
                            className="p-1 hover:text-blue-400 transition-colors"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                       </div>
                       <div className="h-4 w-px bg-white/10" />
                       <div className="flex items-center gap-4">
                          <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="p-1 hover:text-blue-400">
                             <ZoomOut className="w-4 h-4" />
                          </button>
                          <span className="text-[10px] font-black uppercase tracking-widest min-w-[40px] text-center">
                            {zoom}%
                          </span>
                          <button onClick={() => setZoom(Math.min(200, zoom + 10))} className="p-1 hover:text-blue-400">
                             <ZoomIn className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                  </div>

                  {/* Right Sidebar - Settings */}
                  <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <Settings2 className="w-4 h-4 text-blue-600" />
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Settings</h3>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                      {/* Position */}
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                          Placement <div className="h-px flex-1 bg-gray-50" />
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {positions.map((pos) => (
                            <button
                              key={pos.id}
                              onClick={() => setPosition(pos.id as any)}
                              className={`px-2 py-3 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${
                                position === pos.id 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-500/20 active:scale-95' 
                                : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200 hover:bg-blue-50/10'
                              }`}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Config */}
                      <div className="space-y-6 pt-6 border-t border-gray-50">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start Page Number</label>
                          <div className="relative group">
                            <input
                              type="number"
                              min="1"
                              value={startPage}
                              onChange={(e) => setStartPage(parseInt(e.target.value) || 1)}
                              className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-sm font-bold text-gray-900 outline-none focus:bg-white focus:border-blue-100 focus:ring-4 focus:ring-blue-500/5 transition-all"
                            />
                            <Hash className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-blue-400 transition-colors" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Number Format</label>
                          <input
                            type="text"
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            placeholder="e.g. Page {n}"
                            className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-sm font-bold text-gray-900 outline-none focus:bg-white focus:border-blue-100 focus:ring-4 focus:ring-blue-500/5 transition-all"
                          />
                          <p className="text-[9px] text-gray-400 font-medium px-1">Use <span className="text-blue-600 font-bold">{'{n}'}</span> for the auto-incrementing number.</p>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-gray-50">
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                          <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
                            Numbers will be applied to all <span className="text-blue-600 font-black">{totalPages}</span> pages in the chosen position.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                      <button 
                        onClick={handleAddNumbers}
                        disabled={processing}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                      >
                        {processing ? (
                          <RefreshCw className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            Add Numbers
                            <ArrowRight className="w-5 h-5" />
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
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in text-center">
            <div className="max-w-3xl mx-auto bg-white rounded-[4rem] shadow-[0_30px_80px_rgba(0,0,0,0.06)] p-16 border border-gray-50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

              <div className="w-28 h-28 bg-blue-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-blue-500/30 relative z-10 transition-transform hover:scale-110 duration-500">
                <CheckCircle2 size={56} className="text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-6 tracking-tight relative z-10 uppercase">
                Success!
              </h2>
              <p className="text-gray-500 text-lg mb-14 font-medium relative z-10 leading-relaxed px-10">
                Your PDF has been numbered perfectly and is ready for download.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                <button
                  onClick={handleDownload}
                  className="bg-blue-600 hover:bg-blue-700 px-14 py-6 rounded-[1.8rem] flex items-center justify-center gap-4 text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-blue-500/20 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  DOWNLOAD
                </button>
                <button
                  onClick={handleReset}
                  className="bg-gray-900 hover:bg-black px-14 py-6 rounded-[1.8rem] text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-black/10 active:scale-95 transition-all"
                >
                  NEW FILE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default AddPageNumbersPage;
