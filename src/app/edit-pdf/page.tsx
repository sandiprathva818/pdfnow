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
    } catch (error) {
      console.error('Error editing PDF:', error);
      alert('Failed to edit PDF. The PDF might be protected.'); 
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
                <div className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between z-20">
                  <div className="flex items-center gap-6">
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                      <button 
                        onClick={() => setEditMode('annotate')}
                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${editMode === 'annotate' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        Annotate
                      </button>
                      <button 
                        onClick={() => setEditMode('edit')}
                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${editMode === 'edit' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        Edit
                      </button>
                    </div>
                    <div className="h-6 w-px bg-gray-100" />
                    <div className="flex gap-2">
                       <button className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-all">
                          <Hand className="w-5 h-5" />
                       </button>
                       <button className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-all">
                          <MousePointer2 className="w-5 h-5" />
                       </button>
                       <div className="w-px h-6 bg-gray-100 mx-1 self-center" />
                       <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={addTextEdit}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-100 text-gray-600 hover:bg-white hover:border-blue-200 hover:text-blue-600 transition-all"
                        >
                          <Type className="w-5 h-5" />
                       </motion.button>
                       <motion.label 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-100 text-gray-600 hover:bg-white hover:border-blue-200 hover:text-blue-600 transition-all cursor-pointer"
                        >
                          <ImageIcon className="w-5 h-5" />
                          <input type="file" className="hidden" accept="image/*" onChange={addImageEdit} />
                       </motion.label>
                       <button className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-all">
                          <Pencil className="w-5 h-5" />
                       </button>
                       <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={addMaskEdit}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-100 text-gray-600 hover:bg-white hover:border-blue-200 hover:text-blue-600 transition-all"
                        >
                          <Square className="w-5 h-5" />
                       </motion.button>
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
                      <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Pages</h3>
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
                          {/* Actual PDF Page Rendering */}
                          <PDFPage 
                            pdfDoc={pdfDoc} 
                            pageNumber={idx + 1} 
                            scale={(zoom / 100) * 1.5 * scale}
                            className="w-full h-full"
                          />

                          {/* Annotations for this page */}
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
                                  
                                  // Convert display pixels back to PDF points
                                  // displayWidth = dim.width * displayScale
                                  // So x = (displayX / displayWidth) * dim.width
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
                                className={`absolute border-2 border-dashed border-blue-500/50 p-2 select-none cursor-move group z-20 ${editMode === 'edit' || edit.type === 'rect' ? 'bg-white shadow-lg' : ''}`}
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

                  {/* Right Sidebar - Layers & Configuration */}
                  <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                      <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Layers</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                      {edits.length === 0 ? (
                        <div className="text-center py-12 flex flex-col items-center justify-center gap-6">
                           <div className="w-16 h-16 bg-gray-50 border border-dashed border-gray-200 rounded-full flex items-center justify-center">
                              <Plus className="w-6 h-6 text-gray-300" />
                           </div>
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] leading-relaxed">
                             NO LAYERS ADDED YET
                           </p>
                        </div>
                      ) : (
                        <AnimatePresence mode="popLayout">
                          {edits.map((edit, index) => (
                            <motion.div 
                              layout
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              key={edit.id}
                              className={`p-4 rounded-2xl border transition-all group ${currentPage === edit.pageIndex + 1 ? 'border-blue-100 bg-blue-50/10' : 'border-gray-50 bg-white'}`}
                            >
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] font-black bg-gray-100 text-gray-400 w-5 h-5 flex items-center justify-center rounded-lg">{index + 1}</span>
                                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{edit.type.toUpperCase()} - Page {edit.pageIndex + 1}</span>
                                </div>
                                <button onClick={() => removeEdit(edit.id)} className="text-gray-300 hover:text-rose-500 transition-colors">
                                  <Trash2 size={14} />
                                </button>
                              </div>

                              {edit.type === 'text' && (
                                <input 
                                  type="text"
                                  value={edit.content}
                                  onChange={(e) => updateEdit(edit.id, { content: e.target.value })}
                                  className="w-full bg-gray-50 border-none rounded-xl px-4 py-2.5 text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-blue-500/10"
                                />
                              )}
                              
                              <p className="mt-3 text-[8px] text-gray-400 font-medium uppercase tracking-widest italic">
                                Drag box on page to reposition
                              </p>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      )}
                    </div>
                    <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                       <button 
                        onClick={handleProcess}
                        disabled={processing || edits.length === 0}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 py-4 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                       >
                         {processing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                         Finish Editing
                       </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in text-center">
            <div className="max-w-3xl mx-auto bg-white rounded-[4rem] shadow-[0_30px_80px_rgba(0,0,0,0.06)] p-16 border border-gray-50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

              <div className="w-28 h-28 bg-[#10b981] rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-emerald-500/30 relative z-10 transition-transform hover:scale-110 duration-500">
                <CheckCircle2 size={56} className="text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-6 tracking-tight relative z-10 uppercase">
                PDF Refined!
              </h2>
              <p className="text-gray-500 text-lg mb-14 font-medium relative z-10 leading-relaxed px-10">
                Your document has been mastrerfully customized and is now ready for world.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                <button
                  onClick={handleDownload}
                  className="bg-[#10b981] hover:bg-emerald-600 px-14 py-6 rounded-[1.8rem] flex items-center justify-center gap-4 text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  DOWNLOAD
                </button>
                <button
                  onClick={handleReset}
                  className="bg-gray-900 hover:bg-black px-14 py-6 rounded-[1.8rem] text-[14px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-black/10 active:scale-95 transition-all"
                >
                  EDIT NEW
                </button>
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default EditPDFPage;
