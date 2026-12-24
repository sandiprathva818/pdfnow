'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Trash2, Download, ArrowRight, X } from 'lucide-react';

// Reuse basic logic from Organize, but focused on deletion
interface PageThumbnail {
  originalIndex: number;
  image: string;
}

const RemovePagesPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageThumbnail[]>([]);
  const [processing, setProcessing] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [removedIndices, setRemovedIndices] = useState<number[]>([]);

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
      setRemovedIndices([]);
      
      setLoadingImages(true);
      try {
        const processor = PDFProcessor.getInstance();
        const images = await processor.convertToImages(selectedFile);
        setPages(images.map((img, idx) => ({
          originalIndex: idx,
          image: img
        })));
      } catch (err) {
        console.error(err);
        setFile(null);
      } finally {
        setLoadingImages(false);
      }
    }
  };

  const toggleRemove = (index: number) => {
    setRemovedIndices(prev => {
      if (prev.includes(index)) return prev.filter(i => i !== index);
      return [...prev, index];
    });
  };

  const handleRemove = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      // Logic: Keep all pages EXCEPT those in removedIndices
      // organizePDF takes: file, pageOrder (indices to KEEP), pagesToDelete (optional helper)
      
      const allIndices = pages.map(p => p.originalIndex);
      const keepIndices = allIndices.filter(i => !removedIndices.includes(i));

      if (keepIndices.length === 0) {
        alert("You cannot remove all pages!");
        setProcessing(false);
        return;
      }

      const blob = await processor.organizePDF(file.file, keepIndices);
      const newFile = new File([blob], `removed_${file.name}`, { type: 'application/pdf' });

      setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: newFile.name,
        size: newFile.size,
        lastModified: new Date(),
        file: newFile,
        processingStatus: 'completed'
      });
    } catch (error) {
      console.error(error);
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
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Remove Pages
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Delete unwanted pages from your PDF files.
          </p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto">
             <FileUpload multiple={false} onFilesSelected={handleFilesSelected} />
           </div>
        ) : (
           <div className="max-w-6xl mx-auto">
              {!processedFile ? (
                 <>
                   {loadingImages ? (
                      <div className="text-center py-20">Loading pages...</div>
                   ) : (
                      <>
                        <div className="text-center mb-6">
                           <p className="text-gray-600 mb-4">Click pages to remove them.</p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                           {pages.map((page) => {
                              const isRemoved = removedIndices.includes(page.originalIndex);
                              return (
                                <div 
                                  key={page.originalIndex} 
                                  onClick={() => toggleRemove(page.originalIndex)}
                                  className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${isRemoved ? 'border-red-500 opacity-50 bg-red-50' : 'border-transparent hover:border-gray-300'}`}
                                >
                                   <img src={page.image} className="w-full h-auto" />
                                   <div className="absolute inset-0 flex items-center justify-center">
                                      {isRemoved && <div className="bg-red-500 text-white p-2 rounded-full"><Trash2 /></div>}
                                   </div>
                                    <div className="text-center text-xs p-1">{page.originalIndex + 1}</div>
                                </div>
                              );
                           })}
                        </div>
                        <div className="mt-8 text-center">
                           {removedIndices.length > 0 && (
                              <p className="text-sm text-gray-600 mb-4">
                                 {removedIndices.length} page{removedIndices.length > 1 ? 's' : ''} selected for removal
                              </p>
                           )}
                           <button 
                              onClick={handleRemove} 
                              disabled={processing || removedIndices.length === 0} 
                              className="btn bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 text-base rounded-xl font-bold shadow-lg"
                            >
                              {processing ? 'Removing Pages...' : `Remove ${removedIndices.length > 0 ? removedIndices.length : ''} Page${removedIndices.length !== 1 ? 's' : ''}`}
                            </button>
                           {removedIndices.length === 0 && (
                              <p className="text-sm text-gray-500 mt-3">Click on pages above to select them for removal</p>
                           )}
                        </div>
                      </>
                   )}
                 </>
              ) : (
                 <div className="text-center bg-white p-12 rounded-xl shadow-strong max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold mb-4">Pages Removed!</h2>
                    <button onClick={handleDownload} className="btn bg-red-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg"><Download /> Download PDF</button>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export default RemovePagesPage;
