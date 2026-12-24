'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Plus, Download, ArrowRight, Trash2, GripVertical, CheckCircle2, RefreshCw, Layers } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';

const MergePDFPage: React.FC = () => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<ProcessedPDFFile[]>([]);

  const toolInfo = TOOLS.find(t => t.id === 'merge-pdf')!;

  const handleFilesSelected = (newFiles: File[]) => {
    const pdfFiles: PDFFile[] = newFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      lastModified: new Date(file.lastModified),
      file,
    }));
    
    setFiles(prev => [...prev, ...pdfFiles]);
  };

  const handleRemoveFile = (fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newFiles = [...files];
    const [movedFile] = newFiles.splice(fromIndex, 1);
    newFiles.splice(toIndex, 0, movedFile);
    setFiles(newFiles);
  };

  const handleMerge = async () => {
    if (files.length === 0) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const mergedBlob = await processor.mergePDFs(files.map(f => f.file));
      const mergedFile = new File([mergedBlob], `merged_${Date.now()}.pdf`, { type: 'application/pdf' });
      
      const processedFile: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: mergedFile.name,
        size: mergedFile.size,
        lastModified: new Date(mergedFile.lastModified),
        file: mergedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFiles([processedFile]);
    } catch (error) {
      console.error('Error merging PDFs:', error);
      alert('Failed to merge PDFs. Please try perfectly valid PDF files.'); 
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = (file: ProcessedPDFFile) => {
    const url = URL.createObjectURL(file.file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFiles([]);
    setProcessedFiles([]);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {processedFiles.length === 0 ? (
          <div className="space-y-12">
            {files.length === 0 ? (
              <div className="max-w-3xl mx-auto">
                <FileUpload
                  multiple={true}
                  onFilesSelected={handleFilesSelected}
                />
              </div>
            ) : (
              <div className="max-w-5xl mx-auto space-y-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-gray-100/50">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                      <Layers size={28} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight">Merge Queue</h2>
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{files.length} documents ready to combine</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.multiple = true;
                        input.accept = '.pdf';
                        input.onchange = (e) => {
                          const target = e.target as HTMLInputElement;
                          if (target.files) handleFilesSelected(Array.from(target.files));
                        };
                        input.click();
                      }}
                      className="px-6 py-3 rounded-xl bg-blue-50 text-blue-600 font-extrabold text-xs uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add More
                    </button>
                    <button
                      onClick={handleReset}
                      className="px-6 py-3 rounded-xl bg-rose-50 text-rose-500 font-extrabold text-xs uppercase tracking-widest hover:bg-rose-100 transition-all"
                    >
                      Reset All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence mode="popLayout">
                    {files.map((file, index) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        key={file.id}
                        className="group relative bg-white/60 backdrop-blur-sm border border-white rounded-[2rem] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                        draggable
                        onDragStartCapture={(e: React.DragEvent) => e.dataTransfer.setData('text/plain', index.toString())}
                        onDragOverCapture={(e: React.DragEvent) => e.preventDefault()}
                        onDropCapture={(e: React.DragEvent) => {
                          e.preventDefault();
                          const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                          const toIndex = index;
                          if (fromIndex !== toIndex) handleReorder(fromIndex, toIndex);
                        }}
                      >
                        <div className="absolute top-4 left-4 w-8 h-8 bg-blue-500 text-white rounded-xl flex items-center justify-center font-black text-xs shadow-md group-hover:scale-110 transition-transform">
                          {index + 1}
                        </div>
                        
                        <button
                          onClick={() => handleRemoveFile(file.id)}
                          className="absolute top-4 right-4 w-9 h-9 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center border border-rose-100/50 shadow-sm hover:bg-rose-100 transition-all active:scale-90 z-20"
                          title="Remove from queue"
                        >
                          <Trash2 size={16} />
                        </button>

                        <div className="flex flex-col items-center text-center pt-8 pb-4">
                          <div className="w-16 h-20 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-center mb-5 relative overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
                            {/* Decorative lines represent PDF content */}
                            <div className="absolute inset-x-2 top-4 h-1 bg-gray-200 rounded-full" />
                            <div className="absolute inset-x-2 top-7 h-1 bg-gray-200 rounded-full opacity-60" />
                            <div className="absolute inset-x-2 bottom-4 h-1 bg-gray-200 rounded-full opacity-40" />
                            <GripVertical className="text-gray-300 w-4 h-4 cursor-grab" />
                          </div>
                          <h3 className="font-black text-gray-900 text-sm truncate w-full px-2" title={file.name}>
                            {file.name}
                          </h3>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="flex justify-center pt-8">
                  <button
                    onClick={handleMerge}
                    disabled={processing || files.length < 2}
                    className="btn btn-primary bg-blue-600 hover:bg-blue-700 px-16 py-6 text-xl flex items-center gap-5 disabled:opacity-50 shadow-[0_25px_50px_-12px_rgba(37,99,235,0.4)] transition-all group active:scale-95"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-7 h-7 animate-spin" />
                        Merging Content...
                      </>
                    ) : (
                      <>
                        Merge All Files
                        <ArrowRight className="w-7 h-7 group-hover:translate-x-1.5 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
                {files.length < 2 && (
                  <p className="text-center text-gray-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-6">
                    Please select at least 2 files to continue
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-[3rem] p-10 md:p-14 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
               {/* Background Decorative Element */}
               <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />

               <div className="flex items-center gap-8 relative z-10 text-center md:text-left">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-[2rem] flex items-center justify-center flex-shrink-0 shadow-inner">
                  <CheckCircle2 size={48} className="text-white" />
                </div>
                <div>
                  <h2 className="text-4xl font-black tracking-tight mb-3">Merge Finish!</h2>
                  <p className="text-emerald-50 text-lg font-medium">Your {files.length} documents were successfully combined into one.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 relative z-10 w-full md:w-auto">
                <button
                  onClick={() => handleDownload(processedFiles[0])}
                  className="btn bg-white text-emerald-600 hover:bg-gray-50 px-10 py-5 text-sm font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all"
                >
                  <Download size={20} />
                  Get Merged PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn bg-emerald-500/30 text-white hover:bg-emerald-500/50 border border-white/20 px-10 py-5 text-sm font-black uppercase tracking-widest active:scale-95 transition-all"
                >
                  Merge More
                </button>
              </div>
            </div>

            {/* Preview Card */}
            <div className="bg-white/70 backdrop-blur-2xl border border-white rounded-[3rem] shadow-xl overflow-hidden">
              <div className="px-10 py-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <span className="text-gray-900 font-black flex items-center gap-3 text-xs uppercase tracking-[0.2em]">
                  <Layers size={20} className="text-emerald-600" />
                  Combined PDF Preview
                </span>
              </div>
              <div className="p-10 bg-white/40">
                <PDFPreview file={processedFiles[0]} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default MergePDFPage;