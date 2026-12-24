'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { FileUp, Download, ArrowRight, Check } from 'lucide-react';

interface PageThumbnail {
  originalIndex: number;
  image: string;
}

const ExtractPagesPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageThumbnail[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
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
      setSelectedIndices([]);
      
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

  const toggleSelect = (index: number) => {
    setSelectedIndices(prev => {
      if (prev.includes(index)) return prev.filter(i => i !== index);
      return [...prev, index];
    });
  };

  const handleSelectAll = () => {
     if (selectedIndices.length === pages.length) {
        setSelectedIndices([]);
     } else {
        setSelectedIndices(pages.map(p => p.originalIndex));
     }
  };

  const handleExtract = async () => {
    if (!file) return;
    if (selectedIndices.length === 0) {
       alert("Please select at least one page to extract.");
       return;
    }
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      // Sort indices to maintain order (optional, but usually desired in extract)
      const sortedIndices = [...selectedIndices].sort((a, b) => a - b);
      
      const blob = await processor.organizePDF(file.file, sortedIndices);
      const newFile = new File([blob], `extracted_${file.name}`, { type: 'application/pdf' });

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
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Extract Pages
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Select the pages you want to extract from your PDF.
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
                        <div className="flex justify-between items-center mb-6">
                           <button onClick={handleSelectAll} className="text-primary-blue hover:underline font-medium">
                              {selectedIndices.length === pages.length ? 'Deselect All' : 'Select All'}
                           </button>
                           <span className="text-gray-500">{selectedIndices.length} pages selected</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                           {pages.map((page) => {
                              const isSelected = selectedIndices.includes(page.originalIndex);
                              return (
                                <div 
                                  key={page.originalIndex} 
                                  onClick={() => toggleSelect(page.originalIndex)}
                                  className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${isSelected ? 'border-primary-blue ring-2 ring-blue-100' : 'border-transparent hover:border-gray-300'}`}
                                >
                                   <img src={page.image} className={`w-full h-auto ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                                   <div className="absolute top-2 right-2">
                                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${isSelected ? 'bg-primary-blue border-primary-blue text-white' : 'bg-white border-gray-300'}`}>
                                         {isSelected && <Check size={14} />}
                                      </div>
                                   </div>
                                    <div className="text-center text-xs p-1 font-medium">Page {page.originalIndex + 1}</div>
                                </div>
                              );
                           })}
                        </div>
                        <div className="flex justify-center">
                           <button onClick={handleExtract} disabled={processing || selectedIndices.length === 0} className="btn bg-primary-blue text-white hover:bg-blue-700 px-10 py-4 text-lg">
                              {processing ? 'Extracting...' : 'Extract Pages'}
                           </button>
                        </div>
                      </>
                   )}
                 </>
              ) : (
                 <div className="text-center bg-white p-12 rounded-xl shadow-strong max-w-2xl mx-auto animate-fade-in">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileUp className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Pages Extracted!</h2>
                    <button onClick={handleDownload} className="btn bg-primary-blue text-white hover:bg-blue-700 px-8 py-3 flex items-center gap-2 justify-center mx-auto">
                       <Download /> Download PDF
                    </button>
                    <button onClick={() => { setFile(null); setProcessedFile(null); }} className="mt-8 text-gray-500 hover:text-gray-700 block mx-auto">
                       Extract from another file
                    </button>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export default ExtractPagesPage;
