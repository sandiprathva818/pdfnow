'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, FileText } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';

const WordToPDFPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'word-to-pdf')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    setFile(newFiles[0]);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const pdfBlob = await processor.wordToPDF(file);
      const pdfFile = new File([pdfBlob], file.name.replace(/\.[^/.]+$/, "") + ".pdf", { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: pdfFile.name,
        size: pdfFile.size,
        lastModified: new Date(pdfFile.lastModified),
        file: pdfFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error converting Word to PDF:', error);
      
      // Show the actual error message if available
      const errorMessage = error instanceof Error ? error.message : 'Failed to convert Word document. Ensure it is a valid .docx file.';
      alert(errorMessage);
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
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <FileUpload
                multiple={false}
                accept=".docx"
                onFilesSelected={handleFilesSelected}
                buttonText="Select Word"
                fileTypeLabel="DOCX"
              />
            ) : (
              <div className="bg-white/50 rounded-3xl p-8 md:p-10 border border-white/50 shadow-sm">
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 pb-10 border-b border-gray-100/50 gap-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 text-xl tracking-tight">{file.name}</h3>
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Word Document • {(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="px-6 py-2.5 rounded-xl bg-rose-50 text-rose-500 font-black text-[11px] uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95"
                  >
                    Remove File
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleProcess}
                    disabled={processing}
                    className="btn btn-primary bg-blue-600 hover:bg-blue-700 px-12 py-5 text-lg flex items-center gap-4 disabled:opacity-50 shadow-[0_20px_40px_-10px_rgba(37,99,235,0.3)] group transition-all active:scale-95"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Converting Word to PDF...
                      </>
                    ) : (
                      <>
                        Start Conversion
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center bg-white/50 rounded-[3rem] p-12 border border-white/50 shadow-sm animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
              
              <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight relative z-10">
                Conversion Complete!
              </h2>
              <p className="text-gray-500 text-lg mb-10 font-medium relative z-10">
                Your Word document has been converted to a high-quality PDF.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 px-10 py-5 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-widest shadow-xl shadow-emerald-500/10 active:scale-95 transition-all"
                >
                  <Download className="w-6 h-6" />
                  Download
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-10 py-5 border-gray-100 hover:bg-gray-50 text-gray-600 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                >
                  New Document
                </button>
              </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default WordToPDFPage;
