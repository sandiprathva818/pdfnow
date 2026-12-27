'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { 
  Download, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  Type, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut,
  Hand,
  MousePointer2,
  Pencil,
  Square
} from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';
import PDFPage from '@/components/PDFPage';

interface PDFEdit {
  id: string;
  type: 'text' | 'image' | 'rect';
  pageIndex: number;
  x: number;
  y: number;
  content: string;
  fontSize?: number;
  width?: number;
  height?: number;
}

const EditPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [edits, setEdits] = useState<PDFEdit[]>([]);
  const [pageDimensions, setPageDimensions] = useState<{width: number, height: number}[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [editMode, setEditMode] = useState<'annotate' | 'edit'>('annotate');
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'edit-pdf')!;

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
    
    // Select all page elements and observe them
    const pageElements = scrollContainerRef.current.querySelectorAll('[id^="pdf-page-"]');
    pageElements.forEach(el => observerRef.current?.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [totalPages]);

  const addMaskEdit = () => {
    const pageHeight = pageDimensions[currentPage - 1]?.height || 792;
    const newEdit: PDFEdit = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'rect',
      pageIndex: currentPage - 1,
      x: 50,
      y: pageHeight - 100,
      content: 'mask',
      width: 150,
      height: 25
    };
    setEdits([...edits, newEdit]);
  };

  const addTextEdit = () => {
    const pageHeight = pageDimensions[currentPage - 1]?.height || 792;
    const newEdit: PDFEdit = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'text',
      pageIndex: currentPage - 1,
      x: 50,
      y: pageHeight - 100,
      content: editMode === 'edit' ? 'Edit Text' : 'New Annotation',
      fontSize: 16
    };
    setEdits([...edits, newEdit]);
  };

  const addImageEdit = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const newEdit: PDFEdit = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'image',
        pageIndex: currentPage - 1,
        x: 50,
        y: 600,
        content: e.target?.result as string,
        width: 100,
        height: 100
      };
      setEdits([...edits, newEdit]);
    };
    reader.readAsDataURL(file);
  };

  const removeEdit = (id: string) => {
    setEdits(edits.filter(e => e.id !== id));
  };

  const updateEdit = (id: string, updates: Partial<PDFEdit>) => {
    setEdits(edits.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const handleProcess = async () => {
    if (!file || edits.length === 0) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
    try {
      const processor = PDFProcessor.getInstance();
      // Strip UI-only 'id' from edits before sending to processor
      const processedEdits = edits.map(({ id, ...rest }) => rest);
      const editedBlob = await processor.editPDF(file.file, processedEdits as any);
      const editedFile = new File([editedBlob], `edited_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: editedFile.name,
        size: editedFile.size,
        lastModified: new Date(editedFile.lastModified),
        file: editedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error: any) {
      console.error('Error editing PDF:', error);
      setErrorMessage(error?.message || 'Failed to edit PDF. The PDF may be encrypted.');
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
    setEdits([]);
    setThumbnails([]);
    setErrorMessage(null);
  };

  const scrollToPage = (index: number) => {
    setCurrentPage(index + 1);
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
              <>
                {/* Top Toolbar */}
                <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 z-20">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button 
                        type="button"
                        onClick={() => setEditMode('annotate')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${editMode === 'annotate' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Annotate
                      </button>
                      <button 
                        type="button"
                        onClick={() => setEditMode('edit')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${editMode === 'edit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Edit
                      </button>
                    </div>
                    <div className="hidden sm:block h-5 w-px bg-slate-200" />
                    <div className="flex gap-1.5">
                       <button type="button" onClick={addTextEdit} title="Add Text" className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 hover:bg-white hover:border-slate-300 transition-colors">
                          <Type className="w-4 h-4" />
                       </button>
                       <label title="Add Image" className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 hover:bg-white hover:border-slate-300 transition-colors cursor-pointer">
                          <ImageIcon className="w-4 h-4" />
                          <input type="file" className="hidden" accept="image/*" onChange={addImageEdit} />
                       </label>
                       <button type="button" onClick={addMaskEdit} title="Add Whiteout Mask" className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 hover:bg-white hover:border-slate-300 transition-colors">
                          <Square className="w-4 h-4" />
                       </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 truncate max-w-[140px] sm:max-w-[220px]" title={file.name}>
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
                      <h3 className="text-xs font-semibold text-slate-800">Pages ({totalPages})</h3>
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

                          <AnimatePresence>
                            {edits.filter(e => e.pageIndex === idx).map((edit) => (
                              <motion.div 
                                drag
                                dragMomentum={false}
                                onDragEnd={(event, info) => {
                                  const container = document.getElementById(`pdf-page-${idx}`);
                                  if (!container) return;
                                  
                                  const rect = container.getBoundingClientRect();
                                  const displayX = info.point.x - rect.left;
                                  const displayY = info.point.y - rect.top;
                                  
                                  const newX = (displayX / displayWidth) * dim.width;
                                  const newY = dim.height - ((displayY + (edit.height ? (edit.height * (displayHeight/dim.height)) : 20)) / displayHeight) * dim.height;
                                  
                                  updateEdit(edit.id, { 
                                    x: Math.round(newX), 
                                    y: Math.max(0, Math.round(newY)) 
                                  });
                                }}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                key={edit.id}
                                className={`absolute border-2 border-dashed border-blue-500/60 p-2 select-none cursor-move group z-20 ${editMode === 'edit' || edit.type === 'rect' ? 'bg-white shadow-lg' : ''}`}
                                style={{
                                  left: `${(edit.x / dim.width) * 100}%`,
                                  top: `${((dim.height - edit.y - (edit.height || 20)) / dim.height) * 100}%`,
                                  width: edit.width ? `${(edit.width / dim.width) * 100}%` : 'auto',
                                  height: edit.height ? `${(edit.height / dim.height) * 100}%` : 'auto',
                                }}
                              >
                                {edit.type === 'text' ? (
                                  <span style={{ fontSize: `${(edit.fontSize || 12) * scale * (zoom / 100)}px`, color: 'black' }} className="font-bold whitespace-nowrap">
                                    {edit.content}
                                  </span>
                                ) : edit.type === 'image' ? (
                                  <img src={edit.content} alt="Overlay" className="w-full h-full object-contain pointer-events-none" />
                                ) : (
                                  <div className="w-full h-full bg-white opacity-50 pointer-events-none" />
                                )}
                              </motion.div>
                            ))}
                          </AnimatePresence>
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

                  {/* Right Sidebar - Layers & Configuration */}
                  <div className="w-full lg:w-72 xl:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80 flex flex-col overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200/80">
                      <h3 className="text-xs font-semibold text-slate-800">Layers ({edits.length})</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                      {edits.length === 0 ? (
                        <div className="text-center py-10 flex flex-col items-center justify-center gap-3">
                           <div className="w-12 h-12 bg-slate-50 border border-dashed border-slate-200 rounded-full flex items-center justify-center">
                              <Plus className="w-5 h-5 text-slate-400" />
                           </div>
                           <p className="text-xs text-slate-500">
                             Add text, images, or masks from the toolbar above.
                           </p>
                        </div>
                      ) : (
                        <AnimatePresence mode="popLayout">
                          {edits.map((edit, index) => (
                            <motion.div 
                              layout
                              initial={{ opacity: 0, x: 12 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.96 }}
                              key={edit.id}
                              className={`p-3.5 rounded-xl border transition-all ${currentPage === edit.pageIndex + 1 ? 'border-slate-300 bg-slate-50/70' : 'border-slate-200/80 bg-white'}`}
                            >
                              <div className="flex items-center justify-between mb-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 w-5 h-5 flex items-center justify-center rounded-md">{index + 1}</span>
                                  <span className="text-xs font-medium text-slate-700 capitalize">{edit.type} · Page {edit.pageIndex + 1}</span>
                                </div>
                                <button type="button" onClick={() => removeEdit(edit.id)} className="text-slate-400 hover:text-rose-600 transition-colors">
                                  <Trash2 size={14} />
                                </button>
                              </div>

                              {edit.type === 'text' && (
                                <input 
                                  type="text"
                                  value={edit.content}
                                  onChange={(e) => updateEdit(edit.id, { content: e.target.value })}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-slate-900"
                                />
                              )}
                              
                              <p className="mt-2 text-[11px] text-slate-400">
                                Drag on the page to reposition
                              </p>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      )}
                      {errorMessage && (
                        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
                          {errorMessage}
                        </p>
                      )}
                    </div>
                    <div className="p-5 border-t border-slate-100 bg-slate-50/50">
                       <button 
                        type="button"
                        onClick={handleProcess}
                        disabled={processing || edits.length === 0}
                        className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                       >
                         {processing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                         Apply Edits
                       </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="max-w-xl mx-auto animate-fade-in text-center">
            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-10 border border-slate-200/80">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                PDF Edited
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your edits have been saved into the PDF document.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download Edited PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Edit Another File
                </button>
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default EditPDFPage;
