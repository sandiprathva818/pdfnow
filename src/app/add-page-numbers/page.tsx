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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setErrorMessage(null);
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
    setErrorMessage(null);
    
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
    } catch (error: any) {
      console.error('Error adding page numbers:', error);
      setErrorMessage(error?.message || 'Failed to add page numbers. The PDF may be encrypted.');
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
    setErrorMessage(null);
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
                      <Hash className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900 leading-tight">Add Page Numbers</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Configure position &amp; format</p>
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

                          {/* Numerical Position Indicator Overlay */}
                          <div className={`absolute pointer-events-none transition-all duration-300 z-10 ${
                            position === 'top' ? 'top-3 left-1/2 -translate-x-1/2' :
                            position === 'bottom' ? 'bottom-3 left-1/2 -translate-x-1/2' :
                            position === 'topLeft' ? 'top-3 left-3' :
                            position === 'topRight' ? 'top-3 right-3' :
                            position === 'bottomLeft' ? 'bottom-3 left-3' :
                            'bottom-3 right-3'
                          }`}>
                            <div className="bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5 border border-white">
                              <Hash className="w-3 h-3" />
                              {format.replace('{n}', (idx + startPage).toString())}
                            </div>
                          </div>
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

                  {/* Right Sidebar - Settings */}
                  <div className="w-full lg:w-72 xl:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200/80">
                      <div className="flex items-center gap-2">
                        <Settings2 className="w-4 h-4 text-blue-600" />
                        <h3 className="text-xs font-semibold text-slate-800">Number Settings</h3>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                      {/* Position */}
                      <div className="space-y-2.5">
                        <label className="block text-xs font-medium text-slate-700">
                          Position
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {positions.map((pos) => (
                            <button
                              type="button"
                              key={pos.id}
                              onClick={() => setPosition(pos.id as any)}
                              className={`px-2 py-2.5 rounded-xl border text-[11px] font-medium transition-colors ${
                                position === pos.id 
                                ? 'bg-slate-900 text-white border-slate-900' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Config */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-slate-700">Start Page Number</label>
                          <input
                            type="number"
                            min="1"
                            value={startPage}
                            onChange={(e) => setStartPage(parseInt(e.target.value, 10) || 1)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-slate-700">Number Format</label>
                          <input
                            type="text"
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            placeholder="e.g. Page {n}"
                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                          />
                          <p className="text-[11px] text-slate-500">Use <span className="text-slate-900 font-semibold">{'{n}'}</span> for the page number.</p>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Numbers will be added to all <span className="text-slate-900 font-semibold">{totalPages}</span> pages.
                        </p>
                      </div>

                      {errorMessage && (
                        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
                          {errorMessage}
                        </p>
                      )}
                    </div>

                    <div className="p-5 border-t border-slate-100 bg-slate-50/50">
                      <button 
                        type="button"
                        onClick={handleAddNumbers}
                        disabled={processing}
                        className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                      >
                        {processing ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            Add Page Numbers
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
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                Page Numbers Added
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your PDF has been numbered and is ready for download.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Number Another File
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
