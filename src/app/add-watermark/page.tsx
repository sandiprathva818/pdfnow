'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Stamp, Download, ArrowRight, Settings } from 'lucide-react';
import PDFPreview from '@/components/PDFPreview';

const AddWatermarkPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
  // Watermark Options
  const [text, setText] = useState('CONFIDENTIAL');
  const [opacity, setOpacity] = useState(0.5);
  const [fontSize, setFontSize] = useState(60);
  const [rotation, setRotation] = useState(45);

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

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
      
      // Load preview
      setLoadingPreview(true);
      try {
        const processor = PDFProcessor.getInstance();
        const pdf = await processor.loadPDF(selectedFile);
        const image = await processor.pageToImage(pdf, 1);
        setPreviewImage(image);
      } catch (error) {
        console.error("Error generating preview:", error);
      } finally {
        setLoadingPreview(false);
      }
    }
  };

  const handleProcess = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const blob = await processor.addWatermark(file.file, text, {
        opacity,
        fontSize,
        rotation
      });
      
      const newFile = new File([blob], `watermarked_${file.name}`, { type: 'application/pdf' });

      setProcessedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: newFile.name,
        size: newFile.size,
        lastModified: new Date(),
        file: newFile,
        processingStatus: 'completed'
      });
    } catch (error) {
      console.error('Error adding watermark:', error);
      alert('Failed to add watermark.');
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
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Add Watermark
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Stamp an image or text over your PDF in seconds. choose position, transparency and typography.
          </p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto">
            <FileUpload multiple={false} onFilesSelected={handleFilesSelected} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
             {!processedFile ? (
                <div className="flex flex-col lg:flex-row gap-8">
                   {/* Preview Area */}
                   <div className="flex-1 bg-gray-100 rounded-xl p-8 flex items-center justify-center min-h-[400px] border border-border-subtle">
                      <div className="relative w-full max-w-md bg-white shadow-lg flex items-center justify-center overflow-hidden">
                         {loadingPreview ? (
                            <div className="p-12 text-gray-400">Loading Preview...</div>
                         ) : previewImage ? (
                            <img src={previewImage} alt="PDF Preview" className="w-full h-auto" />
                         ) : (
                            <div className="aspect-[1/1.4] w-full bg-white flex items-center justify-center text-gray-300">No Preview</div>
                         )}

                         {/* Watermark Overlay */}
                         <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 overflow-hidden">
                            <div 
                              style={{ 
                                 opacity: opacity, 
                                 transform: `rotate(${rotation}deg)`,
                                 fontSize: `${fontSize}px`, 
                                 // We use a relative font size or allow it to be big? 
                                 // The user input is px, but preview depends on image size. 
                                 // For now, let's just use it as is, or scale it?
                                 // Let's rely on the user visually adjusting it.
                                 color: 'rgba(50, 50, 50, 1)',
                                 fontWeight: 'bold',
                                 whiteSpace: 'nowrap'
                              }}
                              className="font-bold text-gray-600 select-none"
                            >
                               {text}
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Options Panel */}
                   <div className="w-full lg:w-96 bg-white p-6 rounded-xl shadow-sm border border-border-subtle space-y-6">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                         <Settings size={20} /> Watermark Options
                      </h3>
                      
                      <div>
                         <label className="block text-sm font-medium mb-2">Text</label>
                         <input 
                           type="text" 
                           value={text} 
                           onChange={(e) => setText(e.target.value)}
                           className="w-full p-2 border rounded-lg"
                         />
                      </div>

                      <div>
                         <label className="block text-sm font-medium mb-2">Font Size ({fontSize}px)</label>
                         <input 
                           type="range" 
                           min="10" 
                           max="200" 
                           value={fontSize} 
                           onChange={(e) => setFontSize(Number(e.target.value))}
                           className="w-full"
                         />
                      </div>

                      <div>
                         <label className="block text-sm font-medium mb-2">Opacity ({Math.round(opacity * 100)}%)</label>
                         <input 
                           type="range" 
                           min="0" 
                           max="1" 
                           step="0.1" 
                           value={opacity} 
                           onChange={(e) => setOpacity(Number(e.target.value))}
                           className="w-full"
                         />
                      </div>

                      <div>
                         <label className="block text-sm font-medium mb-2">Rotation ({rotation}°)</label>
                         <input 
                           type="range" 
                           min="0" 
                           max="360" 
                           step="15" 
                           value={rotation} 
                           onChange={(e) => setRotation(Number(e.target.value))}
                           className="w-full"
                         />
                      </div>

                      <button
                        onClick={handleProcess}
                        disabled={processing}
                        className="w-full btn bg-primary-blue text-white hover:bg-blue-700 py-3 mt-4"
                      >
                         {processing ? 'Processing...' : 'Add Watermark'}
                      </button>
                   </div>
                </div>
             ) : (
                <div className="bg-white rounded-xl shadow-strong p-12 text-center animate-fade-in max-w-2xl mx-auto">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Stamp className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Watermark Added!</h2>
                    <button onClick={handleDownload} className="btn bg-primary-blue text-white px-8 py-3 flex items-center gap-2 justify-center mx-auto">
                       <Download /> Download PDF
                    </button>
                    <button onClick={() => { setFile(null); setProcessedFile(null); }} className="block mx-auto mt-6 text-gray-500">
                       Start Over
                    </button>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddWatermarkPage;
