'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { RotateCw, Download } from 'lucide-react';

interface PageThumbnail {
  originalIndex: number;
  image: string;
  rotation: number;
}

const RotatePDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageThumbnail[]>([]);
  const [processing, setProcessing] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);

  const handleFilesSelected = async (newFiles: File[]) => {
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
      
      setLoadingImages(true);
      try {
        const processor = PDFProcessor.getInstance();
        const images = await processor.convertToImages(selectedFile);
        setPages(images.map((img, idx) => ({
          originalIndex: idx,
          image: img,
          rotation: 0
        })));
      } catch (err) {
        setFile(null);
      } finally {
        setLoadingImages(false);
      }
    }
  };

  const handleRotate = (index: number) => {
    setPages(prev => {
      const newPages = [...prev];
      newPages[index].rotation = (newPages[index].rotation + 90) % 360;
      return newPages;
    });
  };

  const handleProcess = async () => {
     if (!file) return;
     setProcessing(true);
     try {
       const processor = PDFProcessor.getInstance();
       const rotationMap: { [page: number]: number } = {};
       pages.forEach(p => {
         if (p.rotation !== 0) rotationMap[p.originalIndex] = p.rotation;
       });

       const blob = await processor.rotatePages(file.file, rotationMap);
       const newFile = new File([blob], `rotated_${file.name}`, { type: 'application/pdf' });

       setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: newFile.name,
        size: newFile.size,
        lastModified: new Date(),
        file: newFile,
        processingStatus: 'completed'
       });
     } catch (e) {
       console.error(e);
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
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
           <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">Rotate PDF</h1>
           <p className="text-gray-600">Rotate pages in your PDF files.</p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto"><FileUpload multiple={false} onFilesSelected={handleFilesSelected} /></div>
        ) : (
           <div className="max-w-6xl mx-auto">
              {!processedFile ? (
                 <>
                   {loadingImages ? <div className="text-center">Loading...</div> : (
                      <>
                        <div className="text-center mb-6">Click pages to rotate.</div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                           {pages.map((page, idx) => (
                              <div key={idx} onClick={() => handleRotate(idx)} className="cursor-pointer border rounded p-2 hover:bg-gray-50 flex flex-col items-center">
                                 <div className="relative transition-transform duration-300" style={{ transform: `rotate(${page.rotation}deg)` }}>
                                    <img src={page.image} className="max-w-full h-auto" />
                                 </div>
                                 <RotateCw size={16} className="mt-2 text-gray-400" />
                              </div>
                           ))}
                        </div>
                        <div className="flex justify-center">
                           <button onClick={handleProcess} disabled={processing} className="btn bg-primary-blue text-white px-8 py-3">{processing ? 'Processing...' : 'Rotate PDF'}</button>
                        </div>
                      </>
                   )}
                 </>
              ) : (
                 <div className="text-center bg-white p-12 rounded-xl shadow-strong max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold mb-4">PDF Rotated!</h2>
                    <button onClick={handleDownload} className="btn bg-primary-blue text-white px-8 py-3"><Download /> Download</button>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export default RotatePDFPage;
