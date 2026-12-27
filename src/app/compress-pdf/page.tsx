'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Minimize2, Download, ArrowRight, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion } from 'framer-motion';

const CompressPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<'extreme' | 'recommended' | 'less'>('recommended');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toolInfo = TOOLS.find(t => t.id === 'compress-pdf')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length > 0) {
      const selectedFile = newFiles[0];
      setFile({
        id: Math.random().toString(36).substr(2, 9),
        name: selectedFile.name,
        size: selectedFile.size,
        lastModified: new Date(selectedFile.lastModified),
        file: selectedFile,
      });
      setProcessedFile(null);
      setErrorMessage(null);
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setErrorMessage(null);

    try {
      const processor = PDFProcessor.getInstance();
      
      let quality = 0.5;
      if (compressionLevel === 'extreme') quality = 0.3;
      if (compressionLevel === 'less') quality = 0.8;

      const compressedBlob = await processor.compressPDF(file.file, quality);
      const compressedFile = new File([compressedBlob], `compressed_${file.name}`, { type: 'application/pdf' });

      setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: compressedFile.name,
        size: compressedFile.size,
        lastModified: new Date(),
        file: compressedFile,
        processingStatus: 'completed'
      });
    } catch (error: any) {
      console.error('Error compressing PDF:', error);
      setErrorMessage(error?.message || 'Failed to compress PDF. The file may be encrypted.');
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

  const getCompressionRatio = () => {
     if (!file || !processedFile) return 0;
     const saved = file.size - processedFile.size;
     return Math.round((saved / file.size) * 100);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!file ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
            <FileUpload
              multiple={false}
              onFilesSelected={handleFilesSelected}
            />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
             {!processedFile ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col md:flex-row shadow-sm">
                   <div className="p-6 sm:p-8 md:w-2/5 border-b md:border-b-0 md:border-r border-slate-200/80 bg-slate-50/70 flex flex-col items-center justify-center text-center">
                       <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center text-emerald-600 mb-4">
                          <Minimize2 size={26} />
                       </div>
                       <h3 className="font-semibold text-base text-slate-900 truncate max-w-full px-2" title={file.name}>{file.name}</h3>
                       <p className="text-slate-500 text-xs mt-1 tabular-nums">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                       <button type="button" onClick={() => { setFile(null); setErrorMessage(null); }} className="mt-5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-rose-600 font-medium text-xs hover:bg-rose-50 transition-colors">
                         Remove File
                       </button>
                   </div>

                   <div className="p-6 sm:p-8 md:w-3/5 space-y-5 flex flex-col justify-center">
                      <div>
                        <h3 className="font-semibold text-slate-900 text-base">Compression Level</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Choose the balance between file size and visual quality</p>
                      </div>
                      
                      <div className="space-y-3">
                         {[
                           { id: 'extreme', label: 'Extreme Compression', sub: 'Smallest file size, lower image resolution' },
                           { id: 'recommended', label: 'Recommended', sub: 'Balanced size reduction and clarity' },
                           { id: 'less', label: 'High Quality', sub: 'Minimal compression, maximum fidelity' }
                         ].map((l) => (
                           <button 
                             type="button"
                             key={l.id}
                             onClick={() => setCompressionLevel(l.id as any)}
                             className={`w-full p-4 border rounded-xl text-left flex items-center gap-3 transition-all ${compressionLevel === l.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                           >
                             <div className="flex-1">
                                <div className="font-semibold text-slate-900 text-sm">{l.label}</div>
                                <div className="text-xs text-slate-500 mt-0.5">{l.sub}</div>
                             </div>
                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${compressionLevel === l.id ? 'border-slate-900' : 'border-slate-300'}`}>
                                {compressionLevel === l.id && <div className="w-2.5 h-2.5 bg-slate-900 rounded-full" />}
                             </div>
                           </button>
                         ))}
                      </div>

                      {errorMessage && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleCompress}
                        disabled={processing}
                        className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 py-3 px-4 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                      >
                         {processing ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Compressing PDF...
                            </>
                         ) : (
                            <>
                              Compress PDF <ArrowRight className="w-4 h-4" />
                            </>
                         )}
                      </button>
                   </div>
                </div>
             ) : (
                <div className="bg-white rounded-2xl p-6 sm:p-10 text-center animate-fade-in max-w-xl mx-auto border border-slate-200/80 shadow-sm">
                    <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                        <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">PDF Compressed</h2>
                    <div className="mb-8">
                       <p className="text-slate-500 text-sm leading-relaxed">
                          Your PDF is now {Math.max(1, 100 - getCompressionRatio())}% of its original size.
                       </p>
                       <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold text-xs">
                          Saved {getCompressionRatio()}% ({((file.size - processedFile.size) / 1024).toFixed(1)} KB)
                       </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center gap-3">
                       <button type="button" onClick={handleDownload} className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors">
                          <Download size={18} /> Download Compressed PDF
                       </button>
                       <button type="button" onClick={() => { setFile(null); setProcessedFile(null); setErrorMessage(null); }} className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl font-semibold text-sm text-slate-700 transition-colors">
                          Compress Another
                       </button>
                    </div>
                </div>
             )}
          </div>
        )}
    </ToolPageLayout>
  );
};

export default CompressPDFPage;
