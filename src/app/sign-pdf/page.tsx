'use client';

import React, { useState, useRef } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, PenTool, Trash2, Layers } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import SignatureCanvas from 'react-signature-canvas';

const SignPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right'>('bottom-right');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const sigCanvas = useRef<SignatureCanvas>(null);

  const handleFilesSelected = async (newFiles: File[]) => {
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
    setPageNumber(1);

    try {
      const info = await PDFProcessor.getInstance().getPDFInfo(selectedFile);
      setTotalPages(info.numPages || 1);
    } catch {
      setTotalPages(1);
    }
  };

  const handleClearSignature = () => {
    sigCanvas.current?.clear();
    setSignatureData(null);
    setErrorMessage(null);
  };

  const handleSaveSignature = () => {
    if (!sigCanvas.current || sigCanvas.current.isEmpty()) return;
    setErrorMessage(null);
    try {
      const trimmed = sigCanvas.current.getTrimmedCanvas();
      if (trimmed && trimmed.width > 0 && trimmed.height > 0) {
        setSignatureData(trimmed.toDataURL('image/png'));
        return;
      }
    } catch {
      // Fallback to raw canvas if trim-canvas fails
    }
    const rawCanvas = sigCanvas.current.getCanvas();
    setSignatureData(rawCanvas.toDataURL('image/png'));
  };

  const handleSign = async () => {
    if (!file || !signatureData) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
    try {
      const processor = PDFProcessor.getInstance();
      const targetPageIndex = Math.max(0, Math.min(pageNumber - 1, totalPages - 1));
      const info = await processor.getPDFInfo(file.file);
      const pageSize = info.pageSizes[targetPageIndex] || { width: 595, height: 842 };

      const sigW = 150;
      const sigH = 65;
      let x = pageSize.width - sigW - 36;
      let y = 36;

      if (position === 'bottom-left') {
        x = 36;
        y = 36;
      } else if (position === 'bottom-center') {
        x = (pageSize.width - sigW) / 2;
        y = 36;
      } else if (position === 'top-right') {
        x = pageSize.width - sigW - 36;
        y = pageSize.height - sigH - 36;
      }

      const signedBlob = await processor.signPDF(file.file, signatureData, {
        pageIndex: targetPageIndex,
        x,
        y,
        width: sigW,
        height: sigH
      });
      
      const signedFile = new File([signedBlob], `signed_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: signedFile.name,
        size: signedFile.size,
        lastModified: new Date(signedFile.lastModified),
        file: signedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error: any) {
      console.error('Error signing PDF:', error);
      setErrorMessage(error?.message || 'Failed to sign PDF. Please check that the file is not password-locked.');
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
    setSignatureData(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Sign PDF
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create your electronic signature and place it on your PDF document securely.
          </p>
        </div>

        {!processedFile ? (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* PDF Upload / Preview Section */}
            <div className="space-y-6">
              {!file ? (
                <div className="h-full">
                   <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                     <span className="bg-primary-blue text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                     Upload Document
                   </h3>
                   <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col h-full min-h-[500px]">
                   <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                     <span className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                       <Layers className="w-4 h-4 text-primary-blue" />
                       {file.name}
                     </span>
                     <button onClick={handleReset} className="text-sm text-gray-400 hover:text-red-500 font-medium font-sans">Remove</button>
                   </div>
                   <div className="flex-1 bg-gray-100/50 p-4">
                      {/* PDF Preview shows how it looks */}
                      <PDFPreview file={{ ...file, processingStatus: 'completed' } as any} />
                   </div>
                </div>
              )}
            </div>

            {/* Signature Section */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="bg-primary-blue text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                Create Signature
              </h3>
              
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                {!signatureData ? (
                  <div className="space-y-6">
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50 overflow-hidden relative">
                       <SignatureCanvas 
                        ref={sigCanvas}
                        penColor="black"
                        canvasProps={{className: "sigCanvas w-full h-64"}}
                      />
                      <div className="absolute bottom-4 left-4 text-xs font-bold text-gray-400 uppercase tracking-widest pointer-events-none">
                        Draw your signature here
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <button 
                        onClick={handleClearSignature}
                        className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-500 font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Clear
                      </button>
                      <button 
                        onClick={handleSaveSignature}
                        className="flex-1 py-3 px-4 rounded-xl bg-gray-900 text-white font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
                      >
                        Apply Signature
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                     <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-8 flex items-center justify-center relative">
                        <img src={signatureData} alt="Signature" className="max-h-32 object-contain" />
                        <button 
                          onClick={() => setSignatureData(null)}
                          className="absolute top-4 right-4 p-2 bg-white rounded-xl shadow-md text-red-500 hover:text-red-600 transition-all hover:scale-110 active:scale-95 border border-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                     
                     <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Page (1–{totalPages})
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={totalPages}
                              value={pageNumber}
                              onChange={(e) => setPageNumber(Math.max(1, Math.min(totalPages, Number(e.target.value) || 1)))}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Placement
                            </label>
                            <select
                              value={position}
                              onChange={(e) => setPosition(e.target.value as any)}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                            >
                              <option value="bottom-right">Bottom Right</option>
                              <option value="bottom-left">Bottom Left</option>
                              <option value="bottom-center">Bottom Center</option>
                              <option value="top-right">Top Right</option>
                            </select>
                          </div>
                        </div>
                     </div>

                     {errorMessage && (
                       <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                         {errorMessage}
                       </div>
                     )}

                     <button
                        onClick={handleSign}
                        disabled={processing || !file}
                        className="btn btn-primary bg-primary-blue text-white hover:bg-blue-700 w-full py-4 text-lg flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-primary-blue/20"
                      >
                        {processing ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            Signing...
                          </>
                        ) : (
                          <>
                            Sign & Download
                            <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </button>
                  </div>
                )}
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
                Document Signed!
              </h2>
              <p className="text-gray-600 mb-8">
                Your signature has been embedded into the document successfully.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-primary-blue hover:bg-blue-700 px-8 py-4 flex items-center justify-center gap-2 shadow-lg shadow-primary-blue/20"
                >
                  <Download className="w-5 h-5" />
                  Download Signed PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-8 py-4 border-2 border-gray-100"
                >
                  Sign Another
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50 p-4 rounded-t-2xl border-x border-t border-gray-100">
                <h3 className="text-gray-700 font-semibold flex items-center gap-2 text-sm uppercase tracking-wider">
                  Signed Document Preview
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

export default SignPDFPage;
