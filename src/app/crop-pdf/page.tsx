'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Crop as CropIcon, MoveVertical, Scissors, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion } from 'framer-motion';

const CropPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState({ width: 612, height: 792 });
  
  const toolInfo = TOOLS.find(t => t.id === 'crop-pdf')!;

  // Crop margins (in points, but we'll use a relative UI)
  const [margins, setMargins] = useState({
    top: 50,
    bottom: 50,
    left: 50,
    right: 50
  });

  const renderPreviewPage = async (doc: any, pageNum: number) => {
    setPreviewLoading(true);
    try {
      const processor = PDFProcessor.getInstance();
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.0 });
      setPageSize({ width: viewport.width, height: viewport.height });
      const img = await processor.pageToImage(doc, pageNum, 'png', 1.5);
      setPreviewImage(img);
    } catch (err) {
      console.error('Error rendering crop preview:', err);
    } finally {
      setPreviewLoading(false);
    }
  };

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
    setCurrentPage(1);
    try {
      const processor = PDFProcessor.getInstance();
      const doc = await processor.loadPDF(selectedFile);
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
      await renderPreviewPage(doc, 1);
    } catch (err) {
      console.error('Error loading PDF for crop preview:', err);
    }
  };

  const handlePageChange = async (nextPage: number) => {
    if (!pdfDoc || nextPage < 1 || nextPage > totalPages) return;
    setCurrentPage(nextPage);
    await renderPreviewPage(pdfDoc, nextPage);
  };

  const handleCrop = async () => {
    if (!file) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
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
    } catch (error: any) {
      console.error('Error cropping PDF:', error);
      setErrorMessage(error?.message || 'Failed to crop PDF. The file may be encrypted or restricted.');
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
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              {!file ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                  <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200/80 flex flex-col">
                  <div className="bg-slate-50/70 px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-800 flex items-center gap-2 truncate">
                      <Scissors className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {totalPages > 1 && (
                        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700">
                          <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage <= 1 || previewLoading}
                            className="p-0.5 disabled:opacity-30 hover:text-slate-900"
                            aria-label="Previous page"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="tabular-nums px-1 font-medium">{currentPage} / {totalPages}</span>
                          <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages || previewLoading}
                            className="p-0.5 disabled:opacity-30 hover:text-slate-900"
                            aria-label="Next page"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-xs font-medium text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                   
                  <div className="flex-1 p-6 sm:p-10 bg-slate-100/70 flex items-center justify-center overflow-auto">
                    {/* Visual Crop Guide */}
                    <div
                      className="relative bg-white shadow-md border border-slate-200 rounded-sm overflow-hidden w-full max-w-[360px] sm:max-w-[400px]"
                      style={{ aspectRatio: `${pageSize.width} / ${pageSize.height}` }}
                    >
                      {previewImage ? (
                        <img
                          src={previewImage}
                          alt={`Page ${currentPage} preview`}
                          className="w-full h-full object-contain block select-none pointer-events-none"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          {previewLoading ? 'Loading page preview...' : 'Preview unavailable'}
                        </div>
                      )}
                      
                      <motion.div 
                        layout
                        className="absolute bg-transparent border-2 border-blue-600 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] z-10 pointer-events-none"
                        style={{
                          top: `${Math.min(90, (margins.top / pageSize.height) * 100)}%`,
                          bottom: `${Math.min(90, (margins.bottom / pageSize.height) * 100)}%`,
                          left: `${Math.min(90, (margins.left / pageSize.width) * 100)}%`,
                          right: `${Math.min(90, (margins.right / pageSize.width) * 100)}%`,
                        }}
                      >
                        <div className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-4 border-l-4 border-blue-600 rounded-tl-sm" />
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-4 border-r-4 border-blue-600 rounded-tr-sm" />
                        <div className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-4 border-l-4 border-blue-600 rounded-bl-sm" />
                        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-4 border-r-4 border-blue-600 rounded-br-sm" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-slate-200/80 flex flex-col gap-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                    <MoveVertical className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm">Crop Margins</h3>
                    <p className="text-xs text-slate-500">Adjust trim zones in points (pt)</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { key: 'top' as const, label: 'Top Margin', max: 250 },
                    { key: 'bottom' as const, label: 'Bottom Margin', max: 250 },
                    { key: 'left' as const, label: 'Left Margin', max: 180 },
                    { key: 'right' as const, label: 'Right Margin', max: 180 },
                  ].map((item) => (
                    <div key={item.key} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-medium text-slate-700">{item.label}</label>
                        <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-md whitespace-nowrap tabular-nums">
                          {margins[item.key]} pt
                        </span>
                      </div>
                      <input 
                        type="range" min="0" max={item.max} step="1"
                        value={margins[item.key]}
                        onChange={(e) => updateMargin(item.key, parseInt(e.target.value, 10))}
                        className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                {errorMessage && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCrop}
                    disabled={processing || !file}
                    className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Cropping PDF...
                      </>
                    ) : (
                      <>
                        Apply Crop
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-slate-400 text-center mt-2.5">
                    Margins apply to all pages in the document
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            <div className="max-w-xl mx-auto text-center bg-white rounded-2xl shadow-sm p-6 sm:p-10 border border-slate-200/80">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                PDF Cropped
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your PDF margins have been trimmed to your specifications.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download Cropped PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Crop Another File
                </button>
              </div>
            </div>

            <div className="max-w-5xl mx-auto">
              <div className="bg-slate-50/70 px-5 py-3.5 border border-slate-200/80 rounded-t-2xl flex items-center gap-2.5">
                <CropIcon size={16} className="text-blue-600" />
                <h3 className="text-slate-800 font-semibold text-xs">
                  Cropped Preview
                </h3>
              </div>
              <div className="bg-white rounded-b-2xl shadow-sm border-x border-b border-slate-200/80 p-4 sm:p-6 min-h-[420px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default CropPDFPage;
