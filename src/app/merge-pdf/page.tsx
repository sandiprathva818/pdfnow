'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Plus, Download, ArrowRight, Trash2, GripVertical, CheckCircle2, RefreshCw, Layers, AlertCircle } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';

const MergePDFPage: React.FC = () => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<ProcessedPDFFile[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setErrorMessage(null);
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
    setErrorMessage(null);
    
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
    } catch (error: any) {
      console.error('Error merging PDFs:', error);
      setErrorMessage(error?.message || 'Failed to merge PDFs. Please ensure all files are valid, unencrypted PDFs.');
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
    setErrorMessage(null);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {processedFiles.length === 0 ? (
          <div className="space-y-8">
            {files.length === 0 ? (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                <FileUpload
                  multiple={true}
                  onFilesSelected={handleFilesSelected}
                />
              </div>
            ) : (
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <Layers size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Merge Queue</h2>
                      <p className="text-slate-500 text-xs">{files.length} documents selected · Drag cards to reorder</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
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
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Files
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-rose-600 font-medium text-xs hover:bg-rose-50 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {files.map((file, index) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        key={file.id}
                        className="group relative bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing"
                        draggable
                        onDragStartCapture={(e: React.DragEvent) => e.dataTransfer.setData('text/plain', index.toString())}
                        onDragOverCapture={(e: React.DragEvent) => e.preventDefault()}
                        onDropCapture={(e: React.DragEvent) => {
                          e.preventDefault();
                          const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
                          const toIndex = index;
                          if (fromIndex !== toIndex) handleReorder(fromIndex, toIndex);
                        }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center font-semibold text-xs">
                            {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(file.id)}
                            className="w-8 h-8 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg flex items-center justify-center transition-colors"
                            title="Remove from queue"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="flex flex-col items-center text-center py-2">
                          <div className="w-12 h-14 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-center mb-3">
                            <GripVertical className="text-slate-400 w-4 h-4" />
                          </div>
                          <h3 className="font-semibold text-slate-900 text-sm truncate w-full" title={file.name}>
                            {file.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 tabular-nums">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {errorMessage && (
                  <div className="max-w-lg mx-auto flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col items-center pt-2">
                  <button
                    type="button"
                    onClick={handleMerge}
                    disabled={processing || files.length < 2}
                    className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed px-8 py-3.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 transition-colors"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Merging PDFs...
                      </>
                    ) : (
                      <>
                        Merge {files.length} Files
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  {files.length < 2 && (
                    <p className="text-center text-slate-500 text-xs mt-3">
                      Add at least 2 PDF files to merge
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle2 size={24} className="text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900">PDFs Merged Successfully</h2>
                  <p className="text-slate-500 text-sm">Combined {files.length} documents into one PDF.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => handleDownload(processedFiles[0])}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                >
                  <Download size={18} />
                  Download Merged PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Merge More
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center gap-2.5 bg-slate-50/70">
                <Layers size={16} className="text-blue-600" />
                <span className="text-slate-800 font-semibold text-xs">
                  Combined PDF Preview
                </span>
              </div>
              <div className="p-4 sm:p-6">
                <PDFPreview file={processedFiles[0]} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default MergePDFPage;