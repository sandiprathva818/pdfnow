'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const RepairPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);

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

  const handleRepair = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const repairedBlob = await processor.repairPDF(file.file);
      const repairedFile = new File([repairedBlob], `repaired_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: repairedFile.name,
        size: repairedFile.size,
        lastModified: new Date(repairedFile.lastModified),
        file: repairedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error repairing PDF:', error);
      alert('Failed to repair PDF. The file might be too severely damaged.'); 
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
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Repair PDF
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Recover data from damaged or corrupted PDF files. Upload your file and let us try to fix it.
          </p>
        </div>

        {!processedFile ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <FileUpload
                multiple={false}
                onFilesSelected={handleFilesSelected}
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-blue/10 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-primary-blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                         <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                         <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{file.name}</h3>
                      <p className="text-gray-500 text-sm">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    Remove
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleRepair}
                    disabled={processing}
                    className="btn btn-primary px-10 py-4 text-lg flex items-center gap-3 disabled:opacity-50 shadow-lg shadow-primary-blue/20"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Repairing...
                      </>
                    ) : (
                      <>
                        Repair PDF
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl shadow-xl p-10 border border-green-50">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                File Repaired!
              </h2>
              <p className="text-gray-600 mb-8">
                We&apos;ve successfully processed and recovered your PDF document.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary px-8 py-4 flex items-center justify-center gap-2 shadow-lg shadow-primary-blue/20"
                >
                  <Download className="w-5 h-5" />
                  Download Repaired PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-8 py-4 border-2 border-gray-100"
                >
                  Repair Another
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50 p-4 rounded-t-2xl border-x border-t border-gray-100">
                <h3 className="text-gray-700 font-semibold flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Document Preview
                </h3>
              </div>
              <div className="bg-white rounded-b-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[500px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepairPDFPage;
