'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, ShieldAlert, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

interface RedactionArea {
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const RedactPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [redactions, setRedactions] = useState<RedactionArea[]>([]);
  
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

  const addRedaction = () => {
    const newRedaction: RedactionArea = {
      id: Math.random().toString(36).substr(2, 9),
      pageIndex: 0,
      x: 50,
      y: 700, // Top area usually
      width: 200,
      height: 30
    };
    setRedactions([...redactions, newRedaction]);
  };

  const removeRedaction = (id: string) => {
    setRedactions(redactions.filter(r => r.id !== id));
  };

  const updateRedaction = (id: string, updates: Partial<RedactionArea>) => {
    setRedactions(redactions.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const handleRedact = async () => {
    if (!file || redactions.length === 0) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const redactedBlob = await processor.redactPDF(file.file, redactions);
      const redactedFile = new File([redactedBlob], `redacted_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: redactedFile.name,
        size: redactedFile.size,
        lastModified: new Date(redactedFile.lastModified),
        file: redactedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error redacting PDF:', error);
      alert('Failed to redact PDF. The PDF might be protected.'); 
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
    setRedactions([]);
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Redact PDF
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Permanently remove sensitive content from your PDF files. Drawn areas will be covered by black rectangles.
          </p>
        </div>

        {!processedFile ? (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {!file ? (
                <FileUpload
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                />
              ) : (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col h-full min-h-[600px]">
                   <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                     <span className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                       <ShieldAlert className="w-4 h-4 text-black" />
                       {file.name}
                     </span>
                     <button onClick={handleReset} className="text-sm text-gray-400 hover:text-red-500 font-medium">Remove</button>
                   </div>
                   
                   <div className="flex-1 bg-gray-100/50 p-8 flex items-center justify-center relative overflow-auto">
                      {/* Interactive Preview for Redaction */}
                      <div className="relative bg-white shadow-2xl border border-gray-200" style={{ width: '400px', height: '560px' }}>
                         <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
                            <ShieldAlert className="w-48 h-48 rotate-12" />
                         </div>
                         
                         {/* Display Redactions */}
                         {redactions.map((red) => (
                           <div 
                            key={red.id}
                            className="absolute bg-black border border-red-500/30 group flex items-center justify-center"
                            style={{
                              left: `${(red.x / 612) * 100}%`, // Standard PDF width is 612
                              top: `${((792 - red.y - red.height) / 792) * 100}%`, // Standard PDF height is 792, inverted Y
                              width: `${(red.width / 612) * 100}%`,
                              height: `${(red.height / 792) * 100}%`,
                            }}
                           >
                              <button 
                                onClick={() => removeRedaction(red.id)}
                                className="p-1.5 bg-red-600 text-white rounded-lg shadow-xl hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center font-bold"
                                title="Remove redaction"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                         ))}
                         
                         <div className="absolute top-4 right-4 text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                            Preview Page 1
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center">
                      <ShieldAlert className="w-5 h-5 text-black" />
                    </div>
                    <h3 className="font-bold text-gray-800">Redactions</h3>
                  </div>
                  <button 
                    onClick={addRedaction}
                    disabled={!file}
                    className="p-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-30 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {redactions.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <EyeOff className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                      <p className="text-xs text-gray-400 font-medium">No redaction areas added yet.</p>
                      {file && (
                        <button 
                          onClick={addRedaction}
                          className="mt-4 text-xs font-bold text-black underline underline-offset-4"
                        >
                          Add first area
                        </button>
                      )}
                    </div>
                  ) : (
                    redactions.map((red, index) => (
                      <div key={red.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative group">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Area #{index + 1}</span>
                          <button 
                            onClick={() => removeRedaction(red.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-gray-400 uppercase">X Position</label>
                            <input 
                              type="number" 
                              value={red.x} 
                              onChange={(e) => updateRedaction(red.id, { x: parseInt(e.target.value) || 0 })}
                              className="w-full text-xs p-2 rounded-lg border border-gray-200"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-gray-400 uppercase">Y Position</label>
                            <input 
                              type="number" 
                              value={red.y} 
                              onChange={(e) => updateRedaction(red.id, { y: parseInt(e.target.value) || 0 })}
                              className="w-full text-xs p-2 rounded-lg border border-gray-200"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-gray-400 uppercase">Width</label>
                            <input 
                              type="number" 
                              value={red.width} 
                              onChange={(e) => updateRedaction(red.id, { width: parseInt(e.target.value) || 0 })}
                              className="w-full text-xs p-2 rounded-lg border border-gray-200"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-gray-400 uppercase">Height</label>
                            <input 
                              type="number" 
                              value={red.height} 
                              onChange={(e) => updateRedaction(red.id, { height: parseInt(e.target.value) || 0 })}
                              className="w-full text-xs p-2 rounded-lg border border-gray-200"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50">
                  <button
                    onClick={handleRedact}
                    disabled={processing || !file || redactions.length === 0}
                    className="btn btn-primary bg-black text-white hover:bg-gray-900 w-full py-4 text-lg flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-black/20"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Redacting...
                      </>
                    ) : (
                      <>
                        Apply Redactions
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-red-50 rounded-2xl p-4 border border-red-100 flex gap-3">
                 <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
                 <p className="text-[10px] text-red-700 leading-relaxed font-medium">
                   <strong>IMPORTANT:</strong> Redaction is permanent. The content behind the black rectangles is removed from the document&apos;s structure and cannot be recovered.
                 </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl shadow-xl p-10 border border-green-50">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                Redaction Complete!
              </h2>
              <p className="text-gray-600 mb-8">
                Your PDF has been processed and sensitive information is now permanently hidden.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-black hover:bg-gray-900 px-8 py-4 flex items-center justify-center gap-2 shadow-lg shadow-black/20"
                >
                  <Download className="w-5 h-5" />
                  Download Redacted PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-8 py-4 border-2 border-gray-100 text-gray-600"
                >
                  New Redaction
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50 p-4 rounded-t-2xl border-x border-t border-gray-100">
                <h3 className="text-gray-700 font-semibold flex items-center gap-2 text-sm uppercase tracking-wider">
                  Redacted Document Preview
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

export default RedactPDFPage;
