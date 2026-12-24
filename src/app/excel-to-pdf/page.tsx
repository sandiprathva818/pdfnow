'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Table } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const ExcelToPDFPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    setFile(newFiles[0]);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const pdfBlob = await processor.excelToPDF(file);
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
      console.error('Error converting Excel to PDF:', error);
      alert('Failed to convert Excel document. Ensure it is a valid .xlsx or .xls file.'); 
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
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Excel to PDF
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-sans">
            Make EXCEL spreadsheets easy to read by converting them to PDF documents.
          </p>
        </div>

        {!processedFile ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <FileUpload
                multiple={false}
                accept=".xlsx,.xls"
                onFilesSelected={handleFilesSelected}
              />
            ) : (
              <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
                <div className="flex items-center justify-between mb-10 pb-8 border-b border-gray-50">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-primary-green/10 rounded-2xl flex items-center justify-center">
                      <Table className="w-7 h-7 text-primary-green" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-xl">{file.name}</h3>
                      <p className="text-gray-500 font-medium">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="text-gray-400 hover:text-red-500 font-bold uppercase text-xs tracking-widest transition-colors"
                  >
                    Remove
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleProcess}
                    disabled={processing}
                    className="btn btn-primary bg-primary-green text-white hover:bg-green-700 px-12 py-5 text-xl flex items-center gap-4 disabled:opacity-50 shadow-xl shadow-primary-green/20 transition-all hover:scale-105 active:scale-95"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Converting...
                      </>
                    ) : (
                      <>
                        Convert to PDF
                        <ArrowRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl shadow-2xl p-12 border border-green-50 animate-fade-in">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4 font-serif">
                Conversion Complete!
              </h2>
              <p className="text-gray-600 text-lg mb-10 font-medium">
                Your Excel spreadsheet has been converted to a clean PDF table.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-primary-green hover:bg-green-700 px-10 py-5 flex items-center justify-center gap-3 text-lg font-bold shadow-xl shadow-primary-green/20"
                >
                  <Download className="w-6 h-6" />
                  Download PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-10 py-5 border-2 border-gray-100 text-gray-600 font-bold text-lg hover:bg-gray-50"
                >
                  Convert Another
                </button>
              </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExcelToPDFPage;
