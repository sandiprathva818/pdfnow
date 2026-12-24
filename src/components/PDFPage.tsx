'use client';

import React, { useEffect, useRef, useState } from 'react';
import PDFProcessor from '@/lib/pdf-processor';

interface PDFPageProps {
  pdfDoc: any;
  pageNumber: number;
  scale: number;
  className?: string;
}

const PDFPage: React.FC<PDFPageProps> = ({ pdfDoc, pageNumber, scale, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const processor = PDFProcessor.getInstance();

  useEffect(() => {
    let isMounted = true;

    const render = async () => {
      if (!pdfDoc || !canvasRef.current) return;
      
      try {
        setLoading(true);
        const canvas = await processor.renderPageToCanvas(pdfDoc, pageNumber, scale);
        
        if (isMounted && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            canvasRef.current.width = canvas.width;
            canvasRef.current.height = canvas.height;
            ctx.drawImage(canvas, 0, 0);
          }
        }
      } catch (error) {
        console.error(`Error rendering page ${pageNumber}:`, error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    render();

    return () => {
      isMounted = false;
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div className={`relative bg-white shadow-2xl transition-all duration-300 ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default PDFPage;
