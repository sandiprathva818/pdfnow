'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, FileText, Trash2 } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const PDFtoWordPage: React.FC = () => {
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
      const wordBlob = await processor.pdfToWord(file);
      // Delivering a true binary .docx file created via Native Engine
      const wordFile = new File([wordBlob], file.name.replace('.pdf', '') + ".docx", { 
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: wordFile.name,
        size: wordFile.size,
        lastModified: new Date(wordFile.lastModified),
        file: wordFile as any,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error converting PDF to Word:', error);
      const message = error instanceof Error ? error.message : 'Failed to convert to Word. The file might be protected or incompatible.';
      alert(message); 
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
    url && URL.revokeObjectURL(url);
    document.body.removeChild(link);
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
            PDF to Word
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Accurately extract text, tables, and images while preserving your document&apos;s original layout.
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
              <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
                <div className="flex items-center justify-between mb-10 pb-8 border-b border-gray-50">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-primary-blue/10 rounded-2xl flex items-center justify-center">
                      <FileText className="w-7 h-7 text-primary-blue" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-xl">{file.name}</h3>
                      <p className="text-gray-500 font-medium tracking-wider text-xs">PDF DOCUMENT • {(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="p-2 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-100 transition-all active:scale-90"
                    title="Remove file"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleProcess}
                    disabled={processing}
                    className="w-full btn bg-primary-blue text-white hover:bg-blue-700 py-5 text-xl font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        Generating Ultra-High Quality...
                      </>
                    ) : (
                      <>
                        Convert to Word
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
                Your PDF has been converted to a professional-grade Word document.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-primary-blue hover:bg-blue-700 px-10 py-5 flex items-center justify-center gap-3 text-lg font-bold shadow-xl shadow-primary-blue/20"
                >
                  <Download className="w-6 h-6" />
                  Download Word (.docx)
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

export default PDFtoWordPage;
