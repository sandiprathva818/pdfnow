'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Minimize2, Download, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion } from 'framer-motion';

const CompressPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<'extreme' | 'recommended' | 'less'>('recommended');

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
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      
      // Map levels to quality (arbitrary mapping for now since pdf-lib is limited)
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
    } catch (error) {
      console.error('Error compressing PDF:', error);
      alert('Failed to compress PDF.');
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
           <div className="max-w-2xl mx-auto">
            <FileUpload
              multiple={false}
              onFilesSelected={handleFilesSelected}
            />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
             {!processedFile ? (
                <div className="bg-white/50 rounded-[2.5rem] border border-white/50 overflow-hidden flex flex-col md:flex-row shadow-sm">
                   <div className="p-10 md:w-1/2 border-b md:border-b-0 md:border-r border-gray-100/50 bg-gray-50/30 flex flex-col items-center justify-center text-center">
                       <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-lg shadow-emerald-500/20">
                          <Minimize2 size={40} />
                       </div>
                       <h3 className="font-black text-xl text-gray-900 tracking-tight mb-2">{file.name}</h3>
                       <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                       <button onClick={() => setFile(null)} className="mt-8 px-6 py-2.5 rounded-xl bg-rose-50 text-rose-500 font-black text-[11px] uppercase tracking-widest hover:bg-rose-100 transition-all">Remove File</button>
                   </div>

                   <div className="p-10 md:w-1/2 space-y-8 flex flex-col justify-center">
                      <h3 className="font-black text-gray-900 tracking-tight text-xl">Compression Mode</h3>
                      
                      <div className="space-y-4">
                         {[
                           { id: 'extreme', label: 'Extreme', sub: 'Maximum size reduction', icon: '🚀' },
                           { id: 'recommended', label: 'Recommended', sub: 'Perfect quality balance', icon: '✨' },
                           { id: 'less', label: 'Less', sub: 'High-fidelity focus', icon: '💎' }
                         ].map((l) => (
                           <button 
                             key={l.id}
                             onClick={() => setCompressionLevel(l.id as any)}
                             className={`w-full p-5 border-2 rounded-2xl text-left flex items-center transition-all duration-300 ${compressionLevel === l.id ? 'border-blue-600 bg-blue-50/50 shadow-md ring-1 ring-blue-600' : 'border-gray-100 hover:border-blue-200 hover:bg-white'}`}
                           >
                             <div className="mr-4 text-2xl">{l.icon}</div>
                             <div className="flex-1">
                                <div className="font-black text-gray-900 text-sm uppercase tracking-wider">{l.label}</div>
                                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{l.sub}</div>
                             </div>
                             <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${compressionLevel === l.id ? 'border-blue-600' : 'border-gray-200'}`}>
                                {compressionLevel === l.id && <div className="w-3 h-3 bg-blue-600 rounded-full" />}
                             </div>
                           </button>
                         ))}
                      </div>

                      <button
                        onClick={handleCompress}
                        disabled={processing}
                        className="w-full btn btn-primary bg-blue-600 hover:bg-blue-700 py-5 text-lg flex items-center justify-center gap-4 shadow-xl transition-all group"
                      >
                         {processing ? (
                            <>
                              <RefreshCw className="w-6 h-6 animate-spin" />
                              Optimizing PDF...
                            </>
                         ) : (
                            <>
                              Compress PDF <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </>
                         )}
                      </button>
                   </div>
                </div>
             ) : (
                <div className="bg-white/50 rounded-[3rem] p-12 text-center animate-fade-in max-w-2xl mx-auto border border-white/50 shadow-sm relative overflow-hidden">
                    {/* Success Background Glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />

                    <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                        <CheckCircle2 className="w-12 h-12 text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4 relative z-10">Optimization Complete!</h2>
                    <div className="mb-10 relative z-10">
                       <p className="text-gray-500 font-medium text-lg leading-relaxed">
                          Your PDF is now {100 - getCompressionRatio()}% of its original size. 
                       </p>
                       <div className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-50 border border-emerald-100/50 text-emerald-600 font-black text-xs uppercase tracking-widest">
                          Saved {getCompressionRatio()}% ({( (file.size - processedFile.size)/1024 ).toFixed(2)} KB)
                       </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
                       <button onClick={handleDownload} className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 px-10 py-5 flex items-center gap-3 shadow-xl shadow-emerald-500/10">
                          <Download size={22} /> Download Optimized PDF
                       </button>
                       <button onClick={() => { setFile(null); setProcessedFile(null); }} className="btn btn-secondary border-gray-100 hover:bg-gray-50 px-10 py-5 font-black text-xs uppercase tracking-widest">
                          Start New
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
