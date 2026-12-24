'use client';

import React, { useState, useEffect } from 'react';
import { ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Image as ImageIcon, Download, ArrowRight, X } from 'lucide-react';

const JpgToPdfPage: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  // Convert files to base64 data URLs for preview
  useEffect(() => {
    const loadPreviews = async () => {
      const urls: string[] = [];
      for (const file of files) {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
        urls.push(dataUrl);
      }
      setPreviewUrls(urls);
    };

    if (files.length > 0) {
      loadPreviews();
    } else {
      setPreviewUrls([]);
    }
  }, [files]);

  const handleFilesSelected = (newFiles: File[]) => {
    // Filter for images
    const imageFiles = newFiles.filter(f => f.type.startsWith('image/'));
    setFiles(prev => [...prev, ...imageFiles]);
    setProcessedFile(null);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const pdfBlob = await processor.imagesToPDF(files);
      const pdfFile = new File([pdfBlob], "images_converted.pdf", { type: 'application/pdf' });

      setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: pdfFile.name,
        size: pdfFile.size,
        lastModified: new Date(),
        file: pdfFile,
        processingStatus: 'completed'
      });
    } catch (error) {
      console.error('Error converting images:', error);
      alert('Failed to convert images to PDF.');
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
            JPG to PDF
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Convert JPG images to PDF in seconds. Easily adjust orientation and margins.
          </p>
        </div>

        {processedFile ? (
           <div className="max-w-2xl mx-auto text-center animate-fade-in bg-white p-12 rounded-xl shadow-strong">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ImageIcon className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Images Converted!</h2>
              <button onClick={handleDownload} className="btn bg-primary-blue text-white hover:bg-blue-700 px-8 py-3 flex items-center justify-center gap-2 mx-auto">
                  <Download size={20} /> Download PDF
              </button>
              <button onClick={() => { setFiles([]); setProcessedFile(null); }} className="mt-8 text-gray-500 hover:text-gray-700 block mx-auto">
                  Convert more images
              </button>
           </div>
        ) : (
           <div className="max-w-4xl mx-auto">
              {files.length === 0 ? (
                 <div className="max-w-2xl mx-auto">
                    <FileUpload 
                      multiple={true}
                      onFilesSelected={handleFilesSelected}
                      accept="image/*"
                    />
                 </div>
              ) : (
                 <div className="space-y-8">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                       {files.map((file, index) => (
                          <div key={index} className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                             <img 
                               src={previewUrls[index]} 
                               alt="preview" 
                               className="w-full h-full object-cover" 
                             />
                             <button 
                               onClick={() => handleRemoveFile(index)} 
                               className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-xl shadow-lg hover:bg-red-600 active:scale-90 transition-all z-10"
                               title="Remove image"
                             >
                                <X size={16} />
                             </button>
                             <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate text-center">
                                {file.name}
                             </div>
                          </div>
                       ))}
                       
                       <div className="aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => {
                             const input = document.createElement('input');
                             input.type = 'file';
                             input.multiple = true;
                             input.accept = 'image/*';
                             input.onchange = (e) => {
                                if ((e.target as HTMLInputElement).files) {
                                   handleFilesSelected(Array.from((e.target as HTMLInputElement).files!));
                                }
                             };
                             input.click();
                          }}
                       >
                          <div className="text-center text-gray-400">
                             <span className="text-4xl">+</span>
                             <p className="text-sm">Add more</p>
                          </div>
                       </div>
                    </div>

                    <div className="flex justify-center">
                       <button 
                         onClick={handleConvert}
                         disabled={processing}
                         className="btn bg-primary-blue text-white hover:bg-blue-700 px-10 py-4 text-xl flex items-center gap-3"
                       >
                          {processing ? 'Converting...' : (
                             <>Convert to PDF <ArrowRight /></>
                          )}
                       </button>
                    </div>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export default JpgToPdfPage;
