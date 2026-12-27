'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, FileText, AlertCircle } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';

const WordToPDFPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'word-to-pdf')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    setFile(newFiles[0]);
    setErrorMessage(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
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
      const msg = error instanceof Error ? error.message : 'Failed to convert Word document. Ensure it is a valid .docx file.';
      setErrorMessage(msg);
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
    setErrorMessage(null);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-2xl mx-auto">
            {!file ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                <FileUpload
                  multiple={false}
                  accept=".docx"
                  onFilesSelected={handleFilesSelected}
                  buttonText="Select Word"
                  fileTypeLabel="DOCX"
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-6 border-b border-slate-100 gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 text-sm sm:text-base truncate" title={file.name}>{file.name}</h3>
                      <p className="text-slate-500 text-xs mt-0.5">Word Document · {(file.size / 1024).toFixed(1)} KB</p>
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

                {errorMessage && (
                  <div className="mb-5 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleProcess}
                    disabled={processing}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Converting to PDF...
                      </>
                    ) : (
                      <>
                        Convert to PDF
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl mx-auto text-center bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-sm animate-fade-in">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                Word Converted to PDF
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your Word document has been converted to a PDF.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-slate-700 font-semibold text-sm transition-colors"
                >
                  Convert Another
                </button>
              </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default WordToPDFPage;
