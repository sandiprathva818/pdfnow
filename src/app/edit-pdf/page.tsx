'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Type, Image as ImageIcon, Plus, Trash2, Settings, History } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';

interface PDFEdit {
  id: string;
  type: 'text' | 'image';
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
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [edits, setEdits] = useState<PDFEdit[]>([]);
  
  const toolInfo = TOOLS.find(t => t.id === 'edit-pdf')!;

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
  };

  const addTextEdit = () => {
    const newEdit: PDFEdit = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'text',
      pageIndex: 0,
      x: 50,
      y: 700,
      content: 'New Text Annotation',
      fontSize: 24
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
        pageIndex: 0,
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
      const editedBlob = await processor.editPDF(file.file, edits);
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
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-10">
            {/* Preview Area */}
            <div className="lg:col-span-3">
              {!file ? (
                <div className="max-w-3xl mx-auto">
                   <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              ) : (
                <div className="bg-white/50 rounded-[2.5rem] shadow-sm overflow-hidden border border-white/50 flex flex-col h-full min-h-[700px]">
                   <div className="bg-gray-50/50 px-8 py-5 border-b border-gray-100/50 flex items-center justify-between">
                     <span className="text-xs font-black text-gray-900 uppercase tracking-[0.2em] flex items-center gap-3">
                       <Settings className="w-4 h-4 text-blue-600" />
                       Editing: {file.name}
                     </span>
                     <button onClick={handleReset} className="text-[10px] font-black uppercase text-rose-500 tracking-widest hover:bg-rose-50 px-4 py-2 rounded-xl transition-all active:scale-95">Discard</button>
                   </div>
                   
                   <div className="flex-1 bg-gray-100/30 p-10 flex items-center justify-center relative overflow-auto">
                      <div className="relative bg-white shadow-2xl border border-gray-200 transition-all duration-500 rounded-sm" style={{ width: '500px', height: '700px' }}>
                         {/* Display Edits as overlays */}
                         <AnimatePresence>
                           {edits.map((edit) => (
                             <motion.div 
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              key={edit.id}
                              className="absolute border-2 border-dashed border-blue-500/50 p-2 select-none pointer-events-none group"
                              style={{
                                left: `${(edit.x / 612) * 100}%`,
                                top: `${((792 - edit.y - (edit.height || 20)) / 792) * 100}%`,
                                width: edit.width ? `${(edit.width / 612) * 100}%` : 'auto',
                                height: edit.height ? `${(edit.height / 792) * 100}%` : 'auto',
                              }}
                             >
                                {edit.type === 'text' ? (
                                  <span style={{ fontSize: `${(edit.fontSize || 12) * (500/612)}px`, color: 'black' }} className="font-bold whitespace-nowrap">
                                    {edit.content}
                                  </span>
                                ) : (
                                  <img src={edit.content} alt="Overlay" className="w-full h-full object-contain" />
                                )}
                                <div className="absolute -top-7 left-0 bg-blue-600 text-white text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-widest shadow-lg">
                                  {edit.type}
                                </div>
                             </motion.div>
                           ))}
                         </AnimatePresence>
                         
                         <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                            <Type className="w-64 h-64 rotate-12" />
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="space-y-8 flex flex-col h-full">
              <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-sm p-8 border border-white flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-100/50">
                  <h3 className="font-black text-gray-900 tracking-tight text-xl">Canvas</h3>
                  <div className="flex gap-3">
                     <button onClick={addTextEdit} className="w-10 h-10 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 flex items-center justify-center active:scale-90 transition-all" title="Add Text">
                        <Type className="w-5 h-5" />
                     </button>
                     <label className="w-10 h-10 bg-gray-900 text-white rounded-xl hover:bg-black shadow-lg shadow-black/20 flex items-center justify-center cursor-pointer active:scale-90 transition-all" title="Add Image">
                        <ImageIcon className="w-5 h-5" />
                        <input type="file" className="hidden" accept="image/*" onChange={addImageEdit} />
                     </label>
                  </div>
                </div>

                <div className="flex-1 space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {edits.length === 0 ? (
                    <div className="text-center py-16 bg-gray-50/50 rounded-[2rem] border border-dashed border-gray-200 flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6">
                        <Plus className="w-8 h-8 text-gray-300" />
                      </div>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] max-w-[150px] leading-relaxed">Choose an element to begin editing</p>
                    </div>
                  ) : (
                    <AnimatePresence mode="popLayout">
                      {edits.map((edit, index) => (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          key={edit.id} 
                          className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-5 group hover:border-blue-200 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${edit.type === 'text' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                {edit.type === 'text' ? <Type className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                              </div>
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Entry #{index + 1}</span>
                            </div>
                            <button onClick={() => removeEdit(edit.id)} className="w-8 h-8 rounded-lg text-gray-300 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                               <Trash2 size={14} />
                            </button>
                          </div>
                          
                          {edit.type === 'text' && (
                            <input 
                              type="text" 
                              value={edit.content} 
                              onChange={(e) => updateEdit(edit.id, { content: e.target.value })}
                              className="w-full px-4 py-3 text-sm border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-bold text-gray-900"
                            />
                          )}

                          <div className="grid grid-cols-2 gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                             <div className="space-y-2">
                                <label className="flex items-center gap-2 px-1">X-Origin</label>
                                <input type="number" value={edit.x} onChange={(e) => updateEdit(edit.id, { x: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-gray-900 font-bold" />
                             </div>
                             <div className="space-y-2">
                                <label className="flex items-center gap-2 px-1">Y-Origin</label>
                                <input type="number" value={edit.y} onChange={(e) => updateEdit(edit.id, { y: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-gray-900 font-bold" />
                             </div>
                             {edit.type === 'text' ? (
                                <div className="space-y-2 col-span-2">
                                  <label className="flex items-center gap-2 px-1">Text Size</label>
                                  <input type="number" value={edit.fontSize} onChange={(e) => updateEdit(edit.id, { fontSize: parseInt(e.target.value) || 12 })} className="w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-gray-900 font-bold" />
                                </div>
                             ) : (
                               <>
                                 <div className="space-y-2">
                                    <label className="flex items-center gap-2 px-1">Width</label>
                                    <input type="number" value={edit.width} onChange={(e) => updateEdit(edit.id, { width: parseInt(e.target.value) || 10 })} className="w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-gray-900 font-bold" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="flex items-center gap-2 px-1">Height</label>
                                    <input type="number" value={edit.height} onChange={(e) => updateEdit(edit.id, { height: parseInt(e.target.value) || 10 })} className="w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-gray-900 font-bold" />
                                 </div>
                               </>
                             )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>

                <div className="mt-10 pt-8 border-t border-gray-100/50">
                  <button
                    onClick={handleProcess}
                    disabled={processing || !file || edits.length === 0}
                    className="w-full btn btn-primary bg-blue-600 hover:bg-blue-700 py-5 text-lg flex items-center justify-center gap-4 disabled:opacity-50 shadow-xl shadow-blue-500/20 active:scale-95 transition-all group"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Rendering...
                      </>
                    ) : (
                      <>
                        Commit Changes
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-3xl mx-auto text-center bg-white/50 backdrop-blur-xl rounded-[3rem] shadow-sm p-14 border border-white/50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />

              <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                <CheckCircle2 size={48} className="text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight relative z-10">
                PDF Refined!
              </h2>
              <p className="text-gray-500 text-lg mb-12 font-medium relative z-10 leading-relaxed">
                Your customizations have been masterfully merged into the document structure.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 px-12 py-5 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-widest shadow-xl shadow-emerald-500/10 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  Download
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-12 py-5 border-gray-100 hover:bg-gray-50 text-gray-600 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                >
                  Edit New
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50/50 px-10 py-6 border-b border-gray-100/50 rounded-t-[2.5rem] border-x border-t flex items-center gap-4">
                <History size={20} className="text-blue-600" />
                <h3 className="text-gray-900 font-black text-xs uppercase tracking-[0.2em]">
                  Master Preview
                </h3>
              </div>
              <div className="bg-white/40 backdrop-blur-xl rounded-b-[2.5rem] shadow-xl border border-gray-100/50 p-10 min-h-[600px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default EditPDFPage;
