'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Image as ImageIcon, Download, ArrowRight } from 'lucide-react';

const PdfToJpgPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);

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
      setProcessed(false);
      setImages([]);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const imgs = await processor.convertToImages(file.file, 'jpeg');
      setImages(imgs);
      setProcessed(true);
    } catch (error) {
      console.error('Error converting PDF to JPG:', error);
      alert('Failed to convert PDF to JPG.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadImage = (dataUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${file?.name.replace('.pdf', '')}_page_${index + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
            PDF to JPG
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Convert each PDF page into a JPG or extract all images contained in the PDF.
          </p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto">
            <FileUpload multiple={false} onFilesSelected={handleFilesSelected} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
             {!processed ? (
                <div className="bg-white rounded-xl shadow-strong p-8 max-w-md mx-auto text-center">
                    <div className="mb-6">
                       <h3 className="font-bold text-lg">{file.name}</h3>
                       <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>

                    <button
                         onClick={handleConvert}
                         disabled={processing}
                         className="w-full btn bg-primary-yellow text-gray-900 hover:bg-yellow-500 py-3 mt-4 font-semibold"
                       >
                          {processing ? 'Converting to JPG...' : 'Convert to JPG'}
                    </button>
                    <button onClick={() => setFile(null)} className="mt-4 text-sm text-gray-500 underline">Remove</button>
                </div>
             ) : (
                <div className="space-y-8 animate-fade-in">
                    <div className="text-center">
                       <h2 className="text-2xl font-bold mb-4">PDF Converted to JPG!</h2>
                       <p className="text-gray-600 mb-8">Download these images to your computer.</p>
                       <button onClick={() => { setFile(null); setProcessed(false); }} className="text-primary-blue hover:underline">Convert another PDF</button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                       {images.map((img, idx) => (
                          <div key={idx} className="bg-white p-2 rounded-lg shadow-sm border group relative">
                             <img src={img} alt={`Page ${idx + 1}`} className="w-full h-auto" />
                             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button 
                                  onClick={() => handleDownloadImage(img, idx)}
                                  className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium hover:bg-gray-100 flex items-center gap-2"
                                >
                                   <Download size={16} /> Download
                                </button>
                             </div>
                             <div className="text-center mt-2 text-sm text-gray-500">Page {idx + 1}</div>
                          </div>
                       ))}
                    </div>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfToJpgPage;
