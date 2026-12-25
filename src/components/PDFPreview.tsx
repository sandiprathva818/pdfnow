'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PDFPreviewProps, PDFFile } from '@/types';
import { X, Download, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const PDFPreview: React.FC<PDFPreviewProps> = ({ 
  file, 
  onRemove, 
  className = '' 
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [canvasUrl, setCanvasUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const processor = PDFProcessor.getInstance();

  useEffect(() => {
    loadPDF();
  }, [file]);

  useEffect(() => {
    if (pdfDoc && currentPage > 0 && currentPage <= totalPages) {
      renderPage();
    }
  }, [currentPage, pdfDoc, scale]);

  const loadPDF = async () => {
    try {
      setLoading(true);
      const pdf = await processor.loadPDF(file.file);
      setPdfDoc(pdf);
      setTotalPages(pdf.numPages);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error loading PDF:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPage = async () => {
    if (!pdfDoc || !canvasRef.current) return;

    try {
      setLoading(true);
      const canvas = await processor.renderPageToCanvas(pdfDoc, currentPage, scale);
      const ctx = canvasRef.current.getContext('2d');
      
      if (ctx) {
        canvasRef.current.width = canvas.width;
        canvasRef.current.height = canvas.height;
        ctx.drawImage(canvas, 0, 0);
        
        // Convert canvas to URL for download
        const url = canvasRef.current.toDataURL('image/png');
        setCanvasUrl(url);
      }
    } catch (error) {
      console.error('Error rendering page:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.25, 3.0));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.25, 0.5));
  };

  const handlePrevious = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNext = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  const handleDownload = () => {
    if (canvasUrl) {
      const link = document.createElement('a');
      link.href = canvasUrl;
      link.download = `${file.name}_page_${currentPage}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`pdf-preview ${className}`}>
      <div className="bg-white rounded-lg shadow-soft overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 p-3 sm:p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 bg-primary-blue rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-text-primary text-xs sm:text-sm truncate">{file.name}</h3>
              <p className="text-[11px] text-text-secondary">{formatFileSize(file.size)}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {onRemove && (
              <button
                onClick={() => onRemove(file.id)}
                className="p-1 text-text-secondary hover:text-red-500 transition-colors"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 p-2.5 sm:p-4 bg-gray-50 border-b border-border-light">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={handleZoomOut}
              disabled={scale <= 0.5}
              className="btn btn-ghost p-2 disabled:opacity-50"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-text-primary min-w-[48px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              disabled={scale >= 3.0}
              className="btn btn-ghost p-2 disabled:opacity-50"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center">
            <button
              onClick={handleDownload}
              disabled={loading || !canvasUrl}
              className="btn btn-secondary text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2"
              aria-label="Download current page"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Canvas Container */}
        <div className="relative bg-gray-100 overflow-auto max-h-[520px] p-2 sm:p-4 flex items-start justify-center">
          {loading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
              <div className="loading-spinner w-8 h-8"></div>
            </div>
          )}
          
          {!loading && totalPages === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">Unable to load PDF</p>
            </div>
          )}
          
          <canvas
            ref={canvasRef}
            className="shadow-medium max-w-full h-auto"
            style={{ display: !loading && totalPages > 0 ? 'block' : 'none' }}
          />
        </div>

        {/* Page Navigation */}
        {totalPages > 0 && (
          <div className="flex items-center justify-between gap-2 p-2.5 sm:p-4 bg-gray-50 border-t border-border-light">
            <button
              onClick={handlePrevious}
              disabled={currentPage <= 1}
              className="btn btn-secondary text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 disabled:opacity-50"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            
            <div className="text-xs sm:text-sm font-medium text-text-primary">
              Page {currentPage} of {totalPages}
            </div>
            
            <button
              onClick={handleNext}
              disabled={currentPage >= totalPages}
              className="btn btn-secondary text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 disabled:opacity-50"
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFPreview;