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
    } catch (error) {
      console.error('Error converting PDF to PowerPoint:', error);
      alert('Failed to convert to PowerPoint. The file might be protected.'); 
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
      <div className="container mx-auto px-4 py-8">
        {!processedFile ? (
          <div className="flex flex-col lg:h-[calc(100vh-190px)] lg:min-h-[540px] lg:max-h-[760px] bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            {!file ? (
              <div className="flex-1 flex items-center justify-center p-12">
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
                <div className="hidden lg:flex w-56 xl:w-64 bg-gray-50/50 border-r border-gray-100 flex-col overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Files className="w-4 h-4 text-blue-600" />
                      <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Pages</h3>
                    </div>
                    <button 
                      onClick={() => {
                        if (selectedPages.length === totalPages) setSelectedPages([]);
                        else setSelectedPages(Array.from({ length: totalPages }, (_, i) => i + 1));
                      }}
                      className="text-[9px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest"
                    >
                      {selectedPages.length === totalPages ? 'Clear All' : 'Select All'}
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {thumbnails.map((url, idx) => (
                      <div 
                        key={idx}
                        className="relative group"
                      >
                        <div 
                          onClick={() => scrollToPage(idx)}
                          className={`cursor-pointer transition-all ${currentPage === idx + 1 ? 'ring-2 ring-blue-500' : 'hover:ring-2 hover:ring-gray-200'} rounded-lg overflow-hidden`}
                        >
                          <div className="bg-white shadow-sm border border-gray-100 rounded-lg overflow-hidden relative aspect-[1/1.4]">
                            <img src={url} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute top-2 left-2 bg-black/60 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              {idx + 1}
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePageSelection(idx + 1);
                          }}
                          className={`absolute top-2 right-2 w-5 h-5 rounded-md flex items-center justify-center transition-all ${selectedPages.includes(idx + 1) ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-300 border border-gray-200 hover:text-blue-600'}`}
                        >
                          <CheckCircle2 size={12} className={selectedPages.includes(idx + 1) ? 'opacity-100' : 'opacity-0'} />
                          {!selectedPages.includes(idx + 1) && <div className="w-2 h-2 rounded-full border border-gray-300" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Center - Scrollable Canvas Area */}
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
                  <div className="sticky bottom-6 left-1/2 -translate-x-1/2 bg-gray-900/90 backdrop-blur-xl text-white px-6 py-3 rounded-2xl flex items-center gap-8 shadow-2xl z-30 transition-all hover:scale-105">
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

                {/* Right Sidebar - Conversion Settings */}
                <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center gap-3">
                    <Settings2 className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Settings</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Layout className="w-4 h-4 text-gray-400" />
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Layout Style</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                        <button className="flex items-center gap-4 p-4 rounded-2xl border-2 border-blue-500 bg-blue-50/10 text-left transition-all group">
                          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                            <Presentation className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-900">Professional</p>
                            <p className="text-[10px] text-gray-400 font-medium">Standard PPTX layout</p>
                          </div>
                        </button>
                        <button className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all text-left opacity-50 cursor-not-allowed">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                            <Layout className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-900">Minimalist</p>
                            <p className="text-[10px] text-gray-400 font-medium">Coming soon</p>
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-50">
                      <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                        <div className="flex items-center justify-between mb-3 text-[10px] font-black uppercase tracking-widest">
                          <span className="text-gray-400">Selected Pages</span>
                          <span className="text-blue-600">{selectedPages.length} Slides</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {selectedPages.slice(0, 10).map(p => (
                            <span key={p} className="bg-white px-2 py-0.5 rounded border border-gray-100 text-[9px] font-bold text-gray-500">
                              {p}
                            </span>
                          ))}
                          {selectedPages.length > 10 && (
                            <span className="text-[9px] font-bold text-gray-400">+{selectedPages.length - 10} more</span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                          Selected pages will be converted into individual slides preserving your layout and text editable.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                    <button 
                      onClick={handleProcess}
                      disabled={processing || selectedPages.length === 0}
                      className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-200 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      {processing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Export to PPTX
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <button 
                      onClick={handleReset}
                      className="w-full mt-4 text-[10px] font-black text-gray-400 hover:text-rose-500 uppercase tracking-widest transition-all"
                    >
                      Discard and Reset
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <div className="bg-white rounded-[3rem] shadow-[0_30px_80px_rgba(0,0,0,0.06)] p-16 border border-gray-50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-orange-500/5 rounded-full blur-[100px] pointer-events-none" />

              <div className="w-28 h-28 bg-orange-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-orange-500/30 relative z-10">
                <CheckCircle2 size={56} className="text-white" />
              </div>
              
              <h2 className="text-4xl font-black text-gray-900 mb-6 tracking-tight relative z-10 uppercase">
                Slides Ready!
              </h2>
              <p className="text-gray-500 text-lg mb-14 font-medium relative z-10 max-w-xl mx-auto leading-relaxed">
                Your PDF has been expertly converted into a professional PowerPoint presentation.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                <button
                  onClick={handleDownload}
                  className="bg-orange-600 hover:bg-orange-700 px-14 py-6 rounded-[1.8rem] flex items-center justify-center gap-4 text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-orange-500/20 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  Download PPTX
                </button>
                <button
                  onClick={handleReset}
                  className="bg-gray-900 hover:bg-black px-14 py-6 rounded-[1.8rem] text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-black/10 active:scale-95 transition-all"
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
