'use client';

import React, { useState } from 'react';
import { PDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, Search, ArrowRight, RefreshCw, CheckCircle2, FileText, Copy, ClipboardCheck } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion } from 'framer-motion';

const OCRPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<{ text: string; pages: string[] } | null>(null);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const toolInfo = TOOLS.find(t => t.id === 'ocr-pdf')!;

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

  const handleOCR = async () => {
    if (!file) return;
    
    setProcessing(true);
    setProgress(0);
    
    try {
      const processor = PDFProcessor.getInstance();
      const result = await processor.ocrPDF(file.file, (p) => {
        setProgress(Math.round(p * 100));
      });
      
      setOcrResult(result);
    } catch (error) {
      console.error('OCR Error:', error);
      alert('Failed to perform OCR. The file might be protected or incompatible.'); 
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadText = () => {
    if (!ocrResult) return;
    const blob = new Blob([ocrResult.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ocr_${file?.name.replace('.pdf', '')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    if (!ocrResult) return;
    navigator.clipboard.writeText(ocrResult.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setFile(null);
    setOcrResult(null);
    setProgress(0);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!ocrResult ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <FileUpload
                multiple={false}
                onFilesSelected={handleFilesSelected}
              />
            ) : (
              <div className="bg-white/50 rounded-3xl p-8 md:p-10 border border-white/50 shadow-sm">
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 pb-10 border-b border-gray-100/50 gap-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
                      <Search className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 text-xl tracking-tight">{file.name}</h3>
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Ready for recognition • {(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="px-6 py-2.5 rounded-xl bg-rose-50 text-rose-500 font-black text-[11px] uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95"
                  >
                    Remove File
                  </button>
                </div>

                {processing && (
                  <div className="mb-10">
                    <div className="flex justify-between text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                      <span>Analyzing text artifacts...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100/50 rounded-full h-4 overflow-hidden p-1">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full shadow-sm" 
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-center">
                  <button
                    onClick={handleOCR}
                    disabled={processing}
                    className="btn btn-primary bg-blue-600 hover:bg-blue-700 px-12 py-5 text-lg flex items-center gap-4 disabled:opacity-50 shadow-[0_20px_40px_-10px_rgba(37,99,235,0.3)] group"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Recognizing Text...
                      </>
                    ) : (
                      <>
                        Start OCR Recognition
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-10 animate-fade-in">
            {/* Success Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] shadow-2xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center flex-shrink-0 shadow-inner">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-black tracking-tight mb-2">OCR Successful!</h2>
                  <p className="text-blue-100 font-medium">We&apos;ve successfully extracted text from {ocrResult.pages.length} pages.</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <button
                  onClick={handleDownloadText}
                  className="btn bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 text-sm font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3"
                >
                  <Download size={18} />
                  Download .txt
                </button>
                <button
                  onClick={handleReset}
                  className="btn bg-blue-500/30 text-white hover:bg-blue-500/50 border border-white/20 px-8 py-4 text-sm font-black uppercase tracking-widest flex items-center justify-center"
                >
                  New Document
                </button>
              </div>
            </div>

            {/* Results Display */}
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden relative">
              <div className="bg-gray-50/50 px-10 py-6 border-b border-gray-100/50 flex items-center justify-between">
                <span className="text-gray-900 font-black flex items-center gap-3 text-xs uppercase tracking-[0.2em]">
                  <FileText size={18} className="text-blue-600" />
                  Recognized Content
                </span>
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all px-5 py-2.5 rounded-xl ${copied ? 'bg-green-50 text-green-600' : 'bg-white text-gray-400 hover:text-blue-600 hover:shadow-sm shadow-inner'}`}
                >
                  {copied ? <ClipboardCheck size={16} /> : <Copy size={16} />}
                  {copied ? 'Content Copied' : 'Copy All Text'}
                </button>
              </div>
              <div className="p-10">
                <div className="bg-gray-50/30 rounded-3xl p-8 min-h-[500px] max-h-[800px] overflow-y-auto font-mono text-sm text-gray-700 leading-[1.8] whitespace-pre-wrap selection:bg-blue-600 selection:text-white border border-gray-100/50">
                  {ocrResult.text || "No text was detected in the document."}
                </div>
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default OCRPDFPage;
