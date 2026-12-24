'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import {
  Download,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Layers,
  ChevronLeft,
  ChevronRight,
  Move,
} from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import SignatureCanvas from 'react-signature-canvas';

const triggerFileDownload = (targetFile: File) => {
  const url = URL.createObjectURL(targetFile);
  const link = document.createElement('a');
  link.href = url;
  link.download = targetFile.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

type PlacementPreset = 'custom' | 'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right';
type ApplyScope = 'current' | 'all' | 'last' | 'custom';

function parseCustomPages(input: string, maxPages: number): number[] {
  const indices: number[] = [];
  const parts = input.split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [startStr, endStr] = trimmed.split('-');
      const start = parseInt(startStr.trim(), 10);
      const end = parseInt(endStr.trim(), 10);
      if (!isNaN(start) && !isNaN(end)) {
        const lo = Math.max(1, Math.min(start, end));
        const hi = Math.min(maxPages, Math.max(start, end));
        for (let p = lo; p <= hi; p++) indices.push(p - 1);
      }
    } else {
      const p = parseInt(trimmed, 10);
      if (!isNaN(p) && p >= 1 && p <= maxPages) {
        indices.push(p - 1);
      }
    }
  }
  return Array.from(new Set(indices)).sort((a, b) => a - b);
}

const SignPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [position, setPosition] = useState<PlacementPreset>('bottom-right');
  const [applyScope, setApplyScope] = useState<ApplyScope>('current');
  const [customPagesInput, setCustomPagesInput] = useState<string>('1');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Percentage coordinates (top-left of signature box relative to PDF page)
  const [sigPos, setSigPos] = useState<{ xPct: number; yPct: number }>({ xPct: 68, yPct: 84 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  // Interactive page canvas state
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [renderingPage, setRenderingPage] = useState(false);
  const pageCanvasRef = useRef<HTMLCanvasElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const sigBoxRef = useRef<HTMLDivElement>(null);
  const sigCanvas = useRef<SignatureCanvas>(null);

  const applyPreset = (preset: PlacementPreset) => {
    setPosition(preset);
    if (preset === 'bottom-right') setSigPos({ xPct: 68, yPct: 84 });
    else if (preset === 'bottom-left') setSigPos({ xPct: 6, yPct: 84 });
    else if (preset === 'bottom-center') setSigPos({ xPct: 37, yPct: 84 });
    else if (preset === 'top-right') setSigPos({ xPct: 68, yPct: 6 });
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
    setPageNumber(1);

    try {
      const processor = PDFProcessor.getInstance();
      const loaded = await processor.loadPDF(selectedFile);
      setPdfDoc(loaded);
      setTotalPages(loaded.numPages || 1);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not load PDF preview.');
      setTotalPages(1);
    }
  };

  const renderCurrentPage = useCallback(async () => {
    if (!pdfDoc || !pageCanvasRef.current) return;
    setRenderingPage(true);
    try {
      const processor = PDFProcessor.getInstance();
      const rendered = await processor.renderPageToCanvas(pdfDoc, pageNumber, 1.4);
      const target = pageCanvasRef.current;
      const ctx = target.getContext('2d');
      if (ctx) {
        target.width = rendered.width;
        target.height = rendered.height;
        ctx.drawImage(rendered, 0, 0);
      }
    } catch (err) {
      console.error('Error rendering page:', err);
    } finally {
      setRenderingPage(false);
    }
  }, [pdfDoc, pageNumber]);

  useEffect(() => {
    renderCurrentPage();
  }, [renderCurrentPage]);

  // Pointer drag handlers for placing signature anywhere on the PDF page
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pageContainerRef.current || !sigBoxRef.current) return;
    e.preventDefault();
    e.stopPropagation();

    const sigRect = sigBoxRef.current.getBoundingClientRect();
    dragOffset.current = {
      dx: e.clientX - sigRect.left,
      dy: e.clientY - sigRect.top,
    };
    setIsDragging(true);
    setPosition('custom');
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pageContainerRef.current || !sigBoxRef.current) return;
    const containerRect = pageContainerRef.current.getBoundingClientRect();
    const sigRect = sigBoxRef.current.getBoundingClientRect();

    const maxLeft = Math.max(0, containerRect.width - sigRect.width);
    const maxTop = Math.max(0, containerRect.height - sigRect.height);

    const rawLeft = e.clientX - containerRect.left - dragOffset.current.dx;
    const rawTop = e.clientY - containerRect.top - dragOffset.current.dy;

    const clampedLeft = Math.max(0, Math.min(rawLeft, maxLeft));
    const clampedTop = Math.max(0, Math.min(rawTop, maxTop));

    setSigPos({
      xPct: (clampedLeft / containerRect.width) * 100,
      yPct: (clampedTop / containerRect.height) * 100,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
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
      let pageIndices: number[] = [targetPageIndex];

      if (totalPages > 1) {
        if (applyScope === 'all') {
          pageIndices = Array.from({ length: totalPages }, (_, i) => i);
        } else if (applyScope === 'last') {
          pageIndices = [totalPages - 1];
        } else if (applyScope === 'custom') {
          const parsed = parseCustomPages(customPagesInput, totalPages);
          if (parsed.length === 0) {
            setErrorMessage(`Please enter valid page numbers between 1 and ${totalPages} (e.g. 1, 3, 5-7).`);
            setProcessing(false);
            return;
          }
          pageIndices = parsed;
        }
      }

      const info = await processor.getPDFInfo(file.file);
      const pageSize = info.pageSizes[pageIndices[0]] || { width: 595, height: 842 };

      // Signature occupies ~25% of page width on preview, mapped proportionally to PDF points
      const sigW = pageSize.width * 0.25;
      const sigH = sigW * 0.42;

      const x = (sigPos.xPct / 100) * pageSize.width;
      // Convert top-down percentage to bottom-up PDF coordinate system
      const y = pageSize.height - (sigPos.yPct / 100) * pageSize.height - sigH;

      const signedBlob = await processor.signPDF(file.file, signatureData, {
        pageIndex: pageIndices[0],
        pageIndices,
        x,
        y,
        width: sigW,
        height: sigH,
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
      triggerFileDownload(signedFile);
    } catch (error: any) {
      console.error('Error signing PDF:', error);
      setErrorMessage(error?.message || 'Failed to sign PDF. Please check that the file is not password-locked.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedFile) return;
    triggerFileDownload(processedFile.file);
  };

  const handleReset = () => {
    setFile(null);
    setPdfDoc(null);
    setProcessedFile(null);
    setSignatureData(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#FAFAFB] pb-12">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-1.5">
            Sign PDF
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Draw your signature, drag it anywhere on the PDF page, and download immediately.
          </p>
        </div>

        {!processedFile ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* PDF Upload / Interactive Page Preview */}
            <div className="lg:col-span-7 min-w-0">
              {!file ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <span className="bg-slate-900 text-white w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold">1</span>
                    Upload Document
                  </h3>
                  <FileUpload
                    multiple={false}
                    onFilesSelected={handleFilesSelected}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200/80 flex flex-col">
                  {/* File Bar */}
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-2 truncate">
                      <Layers className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs text-slate-500 hover:text-red-600 font-medium flex-shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Interactive PDF Page Canvas with Draggable Signature */}
                  <div className="bg-slate-100/80 p-3 sm:p-4 flex flex-col items-center">
                    {signatureData && (
                      <div className="mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-[11px] font-medium text-blue-700">
                        <Move className="w-3 h-3" />
                        Drag the signature box to position it anywhere on the page
                      </div>
                    )}

                    <div
                      ref={pageContainerRef}
                      className="relative inline-block bg-white shadow-md rounded border border-slate-200 overflow-hidden select-none max-w-full"
                    >
                      <canvas
                        ref={pageCanvasRef}
                        className="block max-w-full h-auto"
                      />

                      {renderingPage && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                          <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                        </div>
                      )}

                      {signatureData && (
                        <div
                          ref={sigBoxRef}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          style={{
                            left: `${sigPos.xPct}%`,
                            top: `${sigPos.yPct}%`,
                            width: '25%',
                            aspectRatio: '1 / 0.42',
                          }}
                          className={`absolute z-20 touch-none select-none rounded-md border-2 border-dashed bg-white/85 backdrop-blur-[1px] p-1 flex items-center justify-center transition-shadow ${
                            isDragging
                              ? 'border-blue-600 shadow-lg cursor-grabbing ring-2 ring-blue-500/20'
                              : 'border-blue-500 shadow-sm cursor-grab hover:border-blue-600'
                          }`}
                        >
                          <img
                            src={signatureData}
                            alt="Draggable signature"
                            draggable={false}
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Page Pagination */}
                    {totalPages > 1 && (
                      <div className="mt-3 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                          disabled={pageNumber <= 1}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          Prev
                        </button>
                        <span className="text-xs font-mono text-slate-600">
                          Page {pageNumber} / {totalPages}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
                          disabled={pageNumber >= totalPages}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          Next
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Signature Section */}
            <div className="lg:col-span-5 min-w-0">
              <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 border border-slate-200/80">
                <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="bg-slate-900 text-white w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold">2</span>
                  Create &amp; Place Signature
                </h3>

                {!signatureData ? (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 overflow-hidden relative touch-none">
                      <SignatureCanvas
                        ref={sigCanvas}
                        penColor="black"
                        canvasProps={{ className: 'sigCanvas w-full h-48 sm:h-56 touch-none' }}
                      />
                      <div className="absolute bottom-2.5 left-3 text-[11px] font-medium text-slate-400 pointer-events-none">
                        Draw your signature here
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={handleClearSignature}
                        className="flex-1 btn btn-secondary py-2.5 text-xs sm:text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveSignature}
                        className="flex-1 btn btn-primary py-2.5 text-xs sm:text-sm"
                      >
                        Apply Signature
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 flex items-center justify-center relative">
                      <img src={signatureData} alt="Signature" className="max-h-24 object-contain" />
                      <button
                        type="button"
                        onClick={() => setSignatureData(null)}
                        aria-label="Remove signature"
                        className="absolute top-2.5 right-2.5 p-1.5 bg-white rounded-lg shadow-sm text-red-500 hover:text-red-600 border border-slate-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-3">
                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-5">
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Preview Page
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={totalPages}
                            value={pageNumber}
                            onChange={(e) =>
                              setPageNumber(Math.max(1, Math.min(totalPages, Number(e.target.value) || 1)))
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div className="col-span-7">
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Placement
                          </label>
                          <select
                            value={position}
                            onChange={(e) => applyPreset(e.target.value as PlacementPreset)}
                            className="w-full px-2.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                          >
                            <option value="bottom-right">Bottom Right</option>
                            <option value="bottom-left">Bottom Left</option>
                            <option value="bottom-center">Bottom Center</option>
                            <option value="top-right">Top Right</option>
                            <option value="custom">Custom</option>
                          </select>
                        </div>
                      </div>

                      {totalPages > 1 && (
                        <div className="pt-2 border-t border-slate-200/70 space-y-2">
                          <label className="block text-xs font-medium text-slate-600">
                            Apply Signature To
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setApplyScope('current')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                applyScope === 'current'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              This Page ({pageNumber})
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyScope('all')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                applyScope === 'all'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              All Pages (1–{totalPages})
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyScope('last')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                applyScope === 'last'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              Last Page ({totalPages})
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyScope('custom')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                applyScope === 'custom'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              Custom Pages
                            </button>
                          </div>

                          {applyScope === 'custom' && (
                            <input
                              type="text"
                              value={customPagesInput}
                              onChange={(e) => setCustomPagesInput(e.target.value)}
                              placeholder={`e.g. 1, 3, 5-${totalPages}`}
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {errorMessage && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                        {errorMessage}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleSign}
                      disabled={processing || !file}
                      className="btn btn-primary w-full py-3 text-sm sm:text-base disabled:opacity-50"
                    >
                      {processing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Signing &amp; Downloading...
                        </>
                      ) : (
                        <>
                          Sign &amp; Download Now
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="max-w-xl mx-auto text-center bg-white rounded-2xl shadow-sm p-6 sm:p-8 border border-slate-200/80">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1.5">
                Document Signed &amp; Downloaded!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-6">
                Your signed PDF has started downloading automatically.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn btn-primary px-5 py-2.5 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Download Again
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-secondary px-5 py-2.5 text-sm"
                >
                  Sign Another PDF
                </button>
              </div>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-200/80">
                <h3 className="text-slate-700 font-semibold text-xs uppercase tracking-wider">
                  Signed Document Preview
                </h3>
              </div>
              <div className="p-2 sm:p-4">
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
