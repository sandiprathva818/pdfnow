'use client';

import React, { useState } from 'react';
import { PDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, Search, ArrowRight, RefreshCw, CheckCircle2, FileText, Copy, ClipboardCheck, AlertCircle } from 'lucide-react';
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setErrorMessage(null);
  };

  const handleOCR = async () => {
    if (!file) return;
    
    setProcessing(true);
    setProgress(0);
    setErrorMessage(null);
    
    try {
      const processor = PDFProcessor.getInstance();
      const result = await processor.ocrPDF(file.file, (p) => {
        setProgress(Math.round(p * 100));
      });
      
      setOcrResult(result);
    } catch (error: any) {
      console.error('OCR Error:', error);
      setErrorMessage(error?.message || 'Failed to perform OCR. The file might be protected or incompatible.');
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
    setErrorMessage(null);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!ocrResult ? (
          <div className="max-w-2xl mx-auto">
            {!file ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                <FileUpload
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-6 border-b border-slate-100 gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <Search className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 text-sm sm:text-base truncate" title={file.name}>{file.name}</h3>
                      <p className="text-slate-500 text-xs mt-0.5">{(file.size / 1024).toFixed(1)} KB · Ready for OCR</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-rose-600 font-medium text-xs hover:bg-rose-50 transition-colors shrink-0 self-start sm:self-auto"
                  >
                    Remove File
                  </button>
                </div>

                {processing && (
                  <div className="mb-6">
                    <div className="flex justify-between text-xs font-medium text-slate-600 mb-2">
                      <span>Recognizing text from pages...</span>
                      <span className="tabular-nums">{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="bg-slate-900 h-full rounded-full" 
                      />
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <div className="mb-5 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleOCR}
                    disabled={processing}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Recognizing Text...
                      </>
                    ) : (
                      <>
                        Start OCR Recognition
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            {/* Success Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900">OCR Complete</h2>
                  <p className="text-slate-500 text-sm">Extracted text from {ocrResult.pages.length} pages.</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <button
                  type="button"
                  onClick={handleDownloadText}
                  className="bg-slate-900 hover:bg-slate-800 px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                >
                  <Download size={16} />
                  Download .txt
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 flex items-center justify-center transition-colors"
                >
                  New Document
                </button>
              </div>
            </div>

            {/* Results Display */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="bg-slate-50/70 px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
                <span className="text-slate-800 font-semibold flex items-center gap-2 text-xs">
                  <FileText size={16} className="text-blue-600" />
                  Recognized Content
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 text-xs font-medium transition-colors px-3 py-1.5 rounded-lg border ${copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                >
                  {copied ? <ClipboardCheck size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy All Text'}
                </button>
              </div>
              <div className="p-4 sm:p-6">
                <div className="bg-slate-50 rounded-xl p-4 sm:p-6 min-h-[360px] max-h-[650px] overflow-y-auto font-mono text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap border border-slate-200/70">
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
