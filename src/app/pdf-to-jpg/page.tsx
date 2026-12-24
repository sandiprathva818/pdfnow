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
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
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
                         className="w-full btn bg-yellow-400 text-gray-900 shadow-xl shadow-yellow-500/20 hover:bg-yellow-500 py-4 mt-6 font-black uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-3"
                       >
                          {processing ? (
                            <>
                              <div className="loading-spinner w-5 h-5 border-gray-900/30 border-t-gray-900" />
                              Converting...
                            </>
                          ) : (
                            <>
                              Convert to JPG
                              <ArrowRight className="w-5 h-5" />
                            </>
                          )}
                    </button>
                     <button 
                        onClick={() => setFile(null)} 
                        className="w-full btn btn-secondary mt-4 py-3 text-xs font-black uppercase tracking-[0.2em] border-none bg-gray-50 hover:bg-rose-50 hover:text-rose-500 transition-all"
                     >
                       Remove and start over
                     </button>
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
                           <div key={idx} className="bg-white p-2 rounded-lg shadow-sm border relative">
                              <div className="relative aspect-[3/4] overflow-hidden rounded-md group">
                                <img src={img} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-100 transition-opacity">
                                   <button 
                                     onClick={() => handleDownloadImage(img, idx)}
                                     className="bg-white text-gray-900 px-6 py-2.5 rounded-xl font-bold hover:bg-gray-100 flex items-center gap-2 shadow-2xl active:scale-95 transition-all"
                                   >
                                      <Download size={18} /> Download
                                   </button>
                                </div>
                              </div>
                              <div className="text-center mt-3 text-xs font-black uppercase text-gray-400 tracking-widest">Page {idx + 1}</div>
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
