'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { 
  Download, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  Presentation, 
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Files,
  Settings2,
  Layout
} from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';
import PDFPage from '@/components/PDFPage';

const PDFtoPowerPointPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [pageDimensions, setPageDimensions] = useState<{width: number, height: number}[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'pdf-to-powerpoint')!;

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
      setSelectedPages(Array.from({ length: pdf.numPages }, (_, i) => i + 1));
      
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

  const togglePageSelection = (pageNum: number) => {
    setSelectedPages(prev => 
      prev.includes(pageNum) 
        ? prev.filter(p => p !== pageNum) 
        : [...prev, pageNum].sort((a, b) => a - b)
    );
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

  const handleProcess = async () => {
    if (!file || selectedPages.length === 0) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
    try {
      const processor = PDFProcessor.getInstance();
      const pptxBlob = await processor.pdfToPPTX(file.file, selectedPages);
      
      const pptxFile = new File([pptxBlob], file.name.replace('.pdf', '') + ".pptx", { 
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' 
      });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: pptxFile.name,
        size: pptxFile.size,
        lastModified: new Date(pptxFile.lastModified),
        file: pptxFile as any,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error: any) {
      console.error('Error converting PDF to PowerPoint:', error);
      setErrorMessage(error?.message || 'Failed to convert to PowerPoint. The file may be encrypted.');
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
    setSelectedPages([]);
    setErrorMessage(null);
  };

  const scrollToPage = (index: number) => {
    const pageElement = document.getElementById(`pdf-page-${index}`);
    if (pageElement) {
      pageElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
      fullWidth
    >
      <div className="max-w-7xl mx-auto">
        {!processedFile ? (
          <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            {!file ? (
              <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
                <div className="max-w-2xl w-full">
                  <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                {/* Left Sidebar - Thumbnails */}
                <div className="hidden lg:flex w-52 xl:w-60 bg-slate-50/70 border-r border-slate-200/80 flex-col overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200/80 bg-white flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Files className="w-4 h-4 text-slate-500" />
                      <h3 className="text-xs font-semibold text-slate-800">Pages ({totalPages})</h3>
                    </div>
                    <button 
                      type="button"
                      onClick={() => {
                        if (selectedPages.length === totalPages) setSelectedPages([]);
                        else setSelectedPages(Array.from({ length: totalPages }, (_, i) => i + 1));
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      {selectedPages.length === totalPages ? 'Clear' : 'All'}
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                    {thumbnails.map((url, idx) => (
                      <div key={idx} className="relative group">
                        <div 
                          onClick={() => scrollToPage(idx)}
                          className={`cursor-pointer transition-all ${currentPage === idx + 1 ? 'ring-2 ring-slate-900' : 'hover:ring-2 hover:ring-slate-300'} rounded-lg overflow-hidden`}
                        >
                          <div className="bg-white shadow-sm border border-slate-200/80 rounded-lg overflow-hidden relative aspect-[1/1.4]">
                            <img src={url} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute top-2 left-2 bg-slate-900/75 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                              {idx + 1}
                            </div>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePageSelection(idx + 1);
                          }}
                          className={`absolute top-2 right-2 w-5 h-5 rounded-md flex items-center justify-center transition-all ${selectedPages.includes(idx + 1) ? 'bg-slate-900 text-white' : 'bg-white/90 text-slate-400 border border-slate-200 hover:text-slate-700'}`}
                        >
                          <CheckCircle2 size={12} className={selectedPages.includes(idx + 1) ? 'opacity-100' : 'opacity-0'} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Center - Scrollable Canvas Area */}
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
                  <div className="sticky bottom-3 self-center bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-xl flex items-center gap-4 shadow-lg z-30">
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

                {/* Right Sidebar - Conversion Settings */}
                <div className="w-full lg:w-72 xl:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center gap-2">
                    <Settings2 className="w-4 h-4 text-orange-600" />
                    <h3 className="text-xs font-semibold text-slate-800">Presentation Settings</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                        <Layout className="w-3.5 h-3.5 text-slate-400" />
                        Slide Layout
                      </h4>
                      <div className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-900 bg-slate-50 text-left">
                        <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                          <Presentation className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Standard PPTX</p>
                          <p className="text-[11px] text-slate-500">Preserves page layout &amp; text</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                      <div className="flex items-center justify-between mb-2 text-xs font-medium">
                        <span className="text-slate-600">Selected Pages</span>
                        <span className="text-slate-900 font-semibold">{selectedPages.length} slides</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {selectedPages.slice(0, 12).map(p => (
                          <span key={p} className="bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px] font-medium text-slate-700">
                            {p}
                          </span>
                        ))}
                        {selectedPages.length > 12 && (
                          <span className="text-[11px] text-slate-500">+{selectedPages.length - 12} more</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Selected pages will be converted into individual PowerPoint slides.
                      </p>
                    </div>

                    {errorMessage && (
                      <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
                        {errorMessage}
                      </p>
                    )}
                  </div>

                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-2">
                    <button 
                      type="button"
                      onClick={handleProcess}
                      disabled={processing || selectedPages.length === 0}
                      className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                    >
                      {processing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Creating PPTX...
                        </>
                      ) : (
                        <>
                          Export to PPTX
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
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
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl mx-auto text-center animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-10 border border-slate-200/80">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                Presentation Ready
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your PDF has been converted into a PowerPoint (.pptx) presentation.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download PPTX
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Convert Another
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default PDFtoPowerPointPage;
