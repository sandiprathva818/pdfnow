'use client';

import React, { useState, useEffect } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { LayoutGrid, Download, ArrowRight, RotateCw, Trash2, X } from 'lucide-react';

interface PageThumbnail {
  originalIndex: number;
  image: string;
  rotation: number;
}

const OrganizePDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageThumbnail[]>([]);
  const [processing, setProcessing] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);

  const handleFilesSelected = async (newFiles: File[]) => {
    if (newFiles.length > 0) {
      const selectedFile = newFiles[0];
      const pdfFileVal = {
        id: Math.random().toString(36).substr(2, 9),
        name: selectedFile.name,
        size: selectedFile.size,
        lastModified: new Date(selectedFile.lastModified),
        file: selectedFile,
      };
      setFile(pdfFileVal);
      setProcessedFile(null);
      
      // Load pages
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
        console.error("Error loading pages", err);
        alert("Could not load PDF pages. Maybe the file is corrupted?");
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

  const handleDelete = (index: number) => {
    setPages(prev => prev.filter((_, i) => i !== index));
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (sourceIndex === targetIndex) return;

    setPages(prev => {
      const newPages = [...prev];
      const [movedPage] = newPages.splice(sourceIndex, 1);
      newPages.splice(targetIndex, 0, movedPage);
      return newPages;
    });
  };

  const handleOrganize = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      
      // 1. First, apply rotations.
      // We need to map the CURRENT pages to their rotation requirements.
      // However, rotatePages takes { originalPageIndex: rotation }.
      // If we have reordered, we need to be careful. 
      // Actually, it's safer to rotate the ORIGINAL document first based on what we know, 
      // but simpler to just Rotate -> Then Reorder/Delete?
      // Wait, if I delete page 0, then page 1 becomes page 0.
      
      // Best approach:
      // Create a rotation map for the ORIGINAL indices.
      const rotationMap: { [page: number]: number } = {};
      let hasRotation = false;
      pages.forEach(p => {
        if (p.rotation !== 0) {
          rotationMap[p.originalIndex] = (rotationMap[p.originalIndex] || 0) + p.rotation;
          hasRotation = true;
        }
      });

      let currentFile = file.file;

      if (hasRotation) {
        const rotatedBlob = await processor.rotatePages(currentFile, rotationMap);
        currentFile = new File([rotatedBlob], "rotated_temp.pdf", { type: 'application/pdf' });
      }

      // 2. Now handle Reorder and Delete
      // processor.organizePDF takes (file, pageOrder, pagesToDelete).
      // pageOrder is the list of INDICES to keep, in the new order.
      // Since 'pages' state currently holds the objects in desired order, we just extract their originalIndex.
      
      const newOrder = pages.map(p => p.originalIndex);
      
      const organizedBlob = await processor.organizePDF(currentFile, newOrder); // organizePDF handles filtering only what's in newOrder
      const organizedFile = new File([organizedBlob], `organized_${file.name}`, { type: 'application/pdf' });

       setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: organizedFile.name,
        size: organizedFile.size,
        lastModified: new Date(),
        file: organizedFile,
        processingStatus: 'completed'
      });

    } catch (error) {
       console.error("Error organizing PDF", error);
       alert("Failed to organize PDF.");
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
            Organize PDF
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Sort, add, and delete PDF pages. Drag and drop the pages you want to change.
          </p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto">
            <FileUpload
              multiple={false}
              onFilesSelected={handleFilesSelected}
            />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
             {!processedFile ? (
                <div className="space-y-6">
                    {loadingImages ? (
                       <div className="text-center py-20">
                          <div className="loading-spinner w-12 h-12 border-primary-coral mx-auto mb-4"></div>
                          <p className="text-gray-500">Loading pages...</p>
                       </div>
                    ) : (
                       <>
                         <div className="flex justify-between items-center bg-white p-4 rounded-xl border shadow-sm">
                            <h3 className="font-semibold text-gray-700">{file.name}</h3>
                            <div className="text-sm text-gray-500">{pages.length} pages</div>
                         </div>

                         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {pages.map((page, index) => (
                               <div 
                                 key={`${page.originalIndex}-${index}`} // Composite key as generic index might shift
                                 className="relative group bg-gray-100 p-2 rounded-lg border border-transparent hover:border-primary-coral transition-all cursor-move"
                                 draggable
                                 onDragStart={(e) => handleDragStart(e, index)}
                                 onDragOver={(e) => e.preventDefault()}
                                 onDrop={(e) => handleDrop(e, index)}
                               >
                                  <div className="aspect-[1/1.4] bg-white shadow-sm flex items-center justify-center overflow-hidden relative">
                                     <img 
                                      src={page.image} 
                                      alt={`Page ${page.originalIndex + 1}`} 
                                      className="w-full h-full object-contain transition-transform duration-300"
                                      style={{ transform: `rotate(${page.rotation}deg)` }}
                                     />
                                     
                                     <div className="absolute inset-0 bg-black/5 flex flex-col items-center justify-center gap-3">
                                         <button 
                                           onClick={() => handleRotate(index)}
                                           className="p-2.5 bg-white rounded-xl shadow-lg hover:bg-gray-100 text-gray-800 border border-gray-100/50 hover:scale-110 active:scale-95 transition-all"
                                           title="Rotate"
                                         >
                                            <RotateCw size={18} />
                                         </button>
                                         <button 
                                           onClick={() => handleDelete(index)}
                                           className="p-2.5 bg-rose-50 rounded-xl shadow-lg hover:bg-rose-100 text-rose-600 border border-rose-100/50 hover:scale-110 active:scale-95 transition-all"
                                           title="Delete"
                                         >
                                            <Trash2 size={18} />
                                         </button>
                                     </div>
                                  </div>
                                  <div className="text-center mt-2 text-sm text-gray-500 font-medium">
                                     Page {index + 1}
                                  </div>
                               </div>
                            ))}
                         </div>

                         <div className="flex justify-center pt-8 pb-20">
                            <button
                               onClick={handleOrganize}
                               disabled={processing}
                               className="btn bg-primary-coral text-white hover:bg-red-500 px-10 py-4 text-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all flex items-center gap-3"
                            >
                               {processing ? (
                                  <>
                                    <div className="loading-spinner w-6 h-6 border-white border-t-transparent"></div>
                                    Processing...
                                  </>
                               ) : (
                                  <>Organize PDF <ArrowRight className="w-6 h-6" /></>
                               )}
                            </button>
                         </div>
                       </>
                    )}
                </div>
             ) : (
                <div className="bg-white rounded-xl shadow-strong p-12 text-center animate-fade-in max-w-2xl mx-auto">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <LayoutGrid className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold mb-4">PDF Organized!</h2>
                    <p className="text-gray-600 mb-8 text-lg">
                       Your file has been processed successfully.
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                       <button onClick={handleDownload} className="btn bg-primary-coral text-white hover:bg-red-500 px-8 py-3 flex items-center justify-center gap-2 text-lg">
                          <Download size={24} /> Download File
                       </button>
                    </div>
                     <button onClick={() => { setFile(null); setProcessedFile(null); setPages([]); }} className="mt-8 text-gray-500 hover:text-gray-700">
                       Organize another PDF
                    </button>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizePDFPage;
