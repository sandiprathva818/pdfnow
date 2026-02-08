'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Crop as CropIcon, MoveHorizontal, MoveVertical, Scissors } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';

const CropPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'crop-pdf')!;

  // Crop margins (in points, but we'll use a relative UI)
  const [margins, setMargins] = useState({
    top: 50,
    bottom: 50,
    left: 50,
    right: 50
  });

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

  const handleCrop = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const croppedBlob = await processor.cropPDF(file.file, margins);
      const croppedFile = new File([croppedBlob], `cropped_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: croppedFile.name,
        size: croppedFile.size,
        lastModified: new Date(croppedFile.lastModified),
        file: croppedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error cropping PDF:', error);
      alert('Failed to crop PDF. The PDF might be protected.'); 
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

  const updateMargin = (side: keyof typeof margins, value: number) => {
    setMargins(prev => ({ ...prev, [side]: Math.max(0, value) }));
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-10">
            <div className="lg:col-span-3">
              {!file ? (
                <div className="max-w-3xl mx-auto">
                   <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              ) : (
                <div className="bg-white/50 rounded-[2.5rem] shadow-sm overflow-hidden border border-white/50 min-h-[600px] flex flex-col">
                   <div className="bg-gray-50/50 px-8 py-5 border-b border-gray-100/50 flex items-center justify-between">
                     <span className="text-xs font-black text-gray-900 uppercase tracking-[0.2em] flex items-center gap-3">
                       <Scissors className="w-4 h-4 text-blue-600" />
                       Precision Crop: {file.name}
                     </span>
                     <button onClick={handleReset} className="text-[10px] font-black uppercase text-rose-500 tracking-widest hover:bg-rose-50 px-4 py-2 rounded-xl transition-all active:scale-95">Discard</button>
                   </div>
                   
                   <div className="flex-1 p-16 bg-gray-100/30 flex items-center justify-center overflow-auto">
                      {/* Visual Crop Guide */}
                      <div className="relative bg-white shadow-2xl border border-gray-100 rounded-sm overflow-hidden" style={{ width: '400px', height: '560px' }}>
                        {/* Shaded area to be cropped */}
                        <div className="absolute inset-0 bg-gray-900/40 pointer-events-none backdrop-blur-[1px]"></div>
                        
                        {/* The "Safe" area (content kept) */}
                        <motion.div 
                          layout
                          className="absolute bg-white border-2 border-blue-600 shadow-[0_0_0_9999px_rgba(0,0,0,0.3)] z-10"
                          style={{
                            top: `${(margins.top / 600) * 100}%`,
                            bottom: `${(margins.bottom / 600) * 100}%`,
                            left: `${(margins.left / 400) * 100}%`,
                            right: `${(margins.right / 400) * 100}%`,
                          }}
                        >
                          <div className="absolute inset-0 flex items-center justify-center opacity-[0.05]">
                            <CropIcon className="w-24 h-24 text-blue-600" />
                          </div>
                          
                          {/* Corner handles for decoration */}
                          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-blue-600 rounded-tl-sm"></div>
                          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-blue-600 rounded-tr-sm"></div>
                          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-blue-600 rounded-bl-sm"></div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-blue-600 rounded-br-sm"></div>
                        </motion.div>

                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
                            <Scissors className="w-64 h-64 -rotate-12" />
                        </div>
                      </div>
                   </div>
                </div>
              )}
            </div>

            <div className="space-y-8">
              <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-sm p-8 border border-white h-full flex flex-col">
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-100/50">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                    <MoveVertical className="w-6 h-6" />
                  </div>
                  <h3 className="font-black text-gray-900 tracking-tight text-xl">Presets</h3>
                </div>

                <div className="flex-1 space-y-10">
                  {/* Vertical Margins */}
                  <div className="space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Top Zone</label>
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">{margins.top} PT</span>
                        </div>
                        <input 
                          type="range" min="0" max="250" step="1"
                          value={margins.top}
                          onChange={(e) => updateMargin('top', parseInt(e.target.value))}
                          className="w-full accent-blue-600 h-1.5 bg-gray-100 rounded-full appearance-none cursor-pointer"
                        />
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Bottom Zone</label>
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">{margins.bottom} PT</span>
                        </div>
                        <input 
                          type="range" min="0" max="250" step="1"
                          value={margins.bottom}
                          onChange={(e) => updateMargin('bottom', parseInt(e.target.value))}
                          className="w-full accent-blue-600 h-1.5 bg-gray-100 rounded-full appearance-none cursor-pointer"
                        />
                    </div>
                  </div>

                  <div className="h-px bg-gray-100/50" />

                  {/* Horizontal Margins */}
                  <div className="space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Left Zone</label>
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">{margins.left} PT</span>
                        </div>
                        <input 
                          type="range" min="0" max="180" step="1"
                          value={margins.left}
                          onChange={(e) => updateMargin('left', parseInt(e.target.value))}
                          className="w-full accent-blue-600 h-1.5 bg-gray-100 rounded-full appearance-none cursor-pointer"
                        />
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Right Zone</label>
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">{margins.right} PT</span>
                        </div>
                        <input 
                          type="range" min="0" max="180" step="1"
                          value={margins.right}
                          onChange={(e) => updateMargin('right', parseInt(e.target.value))}
                          className="w-full accent-blue-600 h-1.5 bg-gray-100 rounded-full appearance-none cursor-pointer"
                        />
                    </div>
                  </div>
                </div>

                <div className="mt-12">
                    <button
                        onClick={handleCrop}
                        disabled={processing || !file}
                        className="w-full btn btn-primary bg-blue-600 hover:bg-blue-700 py-5 text-lg flex items-center justify-center gap-4 disabled:opacity-50 shadow-xl shadow-blue-500/10 active:scale-95 transition-all group"
                    >
                        {processing ? (
                        <>
                            <RefreshCw className="w-6 h-6 animate-spin" />
                            Processing...
                        </>
                        ) : (
                        <>
                            Apply Crop
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                        </>
                        )}
                    </button>
                    <p className="text-[9px] font-black text-gray-400 uppercase text-center mt-5 tracking-[0.2em] leading-relaxed">Changes will be applied to all pages globally</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-3xl mx-auto text-center bg-white/50 backdrop-blur-xl rounded-[3rem] shadow-sm p-14 border border-white/50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />

              <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                <CheckCircle2 size={48} className="text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight relative z-10">
                Masterfully Trimmed!
              </h2>
              <p className="text-gray-500 text-lg mb-12 font-medium relative z-10">
                Your PDF margins have been adjusted to your exact specifications.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 px-12 py-5 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-widest shadow-xl shadow-emerald-500/10 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  Download
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-12 py-5 border-gray-100 hover:bg-gray-50 text-gray-600 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                >
                  Crop Another
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50/50 px-10 py-6 border-b border-gray-100/50 rounded-t-[2.5rem] border-x border-t flex items-center gap-4">
                <CropIcon size={20} className="text-blue-600" />
                <h3 className="text-gray-900 font-black text-xs uppercase tracking-[0.2em]">
                  Cropped Preview
                </h3>
              </div>
              <div className="bg-white/40 backdrop-blur-xl rounded-b-[2.5rem] shadow-xl border border-gray-100/50 p-10 min-h-[600px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default CropPDFPage;
