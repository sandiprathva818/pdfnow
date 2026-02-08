'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Hash, Settings2 } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const AddPageNumbersPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  
  // Options
  const [position, setPosition] = useState<'top' | 'bottom' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'>('bottom');
  const [startPage, setStartPage] = useState(1);
  const [format, setFormat] = useState('Page {n}');

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    
    const selectedFile = newFiles[0];
    const pdfFile: PDFFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: selectedFile.name,
      size: selectedFile.size,
      lastModified: new Date(selectedFile.lastModified),
      file: selectedFile,
    };
    
    setFile(pdfFile);
  };

  const handleAddNumbers = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const numberedBlob = await processor.addPageNumbers(file.file, {
        position,
        startPage,
        format,
        fontSize: 12,
      });
      const numberedFile = new File([numberedBlob], `numbered_${file.name}`, { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: numberedFile.name,
        size: numberedFile.size,
        lastModified: new Date(numberedFile.lastModified),
        file: numberedFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error adding page numbers:', error);
      alert('Failed to add page numbers. The PDF might be protected.'); 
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

  const handleReset = () => {
    setFile(null);
    setProcessedFile(null);
  };

  const positions = [
    { id: 'topLeft', label: 'Top Left' },
    { id: 'top', label: 'Top Center' },
    { id: 'topRight', label: 'Top Right' },
    { id: 'bottomLeft', label: 'Bottom Left' },
    { id: 'bottom', label: 'Bottom Center' },
    { id: 'bottomRight', label: 'Bottom Right' },
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-4">
            Add Page Numbers
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose positions, dimensions, typography, and format to add page numbers to your PDF.
          </p>
        </div>

        {!processedFile ? (
          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {!file ? (
                <FileUpload
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                />
              ) : (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 h-full min-h-[500px]">
                   <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                     <span className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                       <FileText className="w-4 h-4 text-primary-purple" />
                       {file.name}
                     </span>
                     <button onClick={handleReset} className="text-sm text-gray-400 hover:text-red-500 font-medium">Remove</button>
                   </div>
                   <div className="p-8 flex items-center justify-center bg-gray-100/50 min-h-[400px]">
                      {/* Placeholder for real PDF preview if needed, or just a nice icon */}
                      <div className="text-center">
                        <div className="w-32 h-44 bg-white rounded-lg shadow-md border border-gray-200 mx-auto mb-4 relative flex items-center justify-center">
                           <Hash className="w-12 h-12 text-gray-200" />
                           {/* Visual indicator of position */}
                           <div className={`absolute w-4 h-4 bg-primary-purple rounded-full shadow-sm shadow-primary-purple/40 animate-pulse ${
                             position === 'top' ? 'top-2 left-1/2 -translate-x-1/2' :
                             position === 'bottom' ? 'bottom-2 left-1/2 -translate-x-1/2' :
                             position === 'topLeft' ? 'top-2 left-2' :
                             position === 'topRight' ? 'top-2 right-2' :
                             position === 'bottomLeft' ? 'bottom-2 left-2' :
                             'bottom-2 right-2'
                           }`} />
                        </div>
                        <p className="text-gray-400 text-sm italic">Example document</p>
                      </div>
                   </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 bg-primary-purple/10 rounded-xl flex items-center justify-center">
                    <Settings2 className="w-5 h-5 text-primary-purple" />
                  </div>
                  <h3 className="font-bold text-gray-800">Numbering Options</h3>
                </div>

                <div className="space-y-6">
                  {/* Position */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Position</label>
                    <div className="grid grid-cols-3 gap-2">
                      {positions.map((pos) => (
                        <button
                          key={pos.id}
                          onClick={() => setPosition(pos.id as any)}
                          className={`px-2 py-3 rounded-xl border text-[10px] font-bold uppercase tracking-tighter transition-all ${
                            position === pos.id 
                            ? 'bg-primary-purple text-white border-primary-purple shadow-md shadow-primary-purple/20' 
                            : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-primary-purple'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Start Page */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">First Page Number</label>
                    <input
                      type="number"
                      min="1"
                      value={startPage}
                      onChange={(e) => setStartPage(parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-purple outline-none transition-all"
                    />
                  </div>

                  {/* Format */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Format</label>
                    <input
                      type="text"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      placeholder="e.g. Page {n}"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-purple outline-none transition-all"
                    />
                    <p className="text-[10px] text-gray-400 mt-2">Use {'{n}'} as a placeholder for the page number.</p>
                  </div>

                  <button
                    onClick={handleAddNumbers}
                    disabled={processing || !file}
                    className="btn btn-primary bg-primary-purple text-white hover:bg-purple-700 w-full py-4 text-lg flex items-center justify-center gap-3 disabled:opacity-50 mt-4 shadow-lg shadow-primary-purple/20"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Add Page Numbers
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl shadow-xl p-10 border border-green-50">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                Numbers Added!
              </h2>
              <p className="text-gray-600 mb-8">
                Your PDF has been updated with page numbers in the specified position.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-primary-purple hover:bg-purple-700 px-8 py-4 flex items-center justify-center gap-2 shadow-lg shadow-primary-purple/20"
                >
                  <Download className="w-5 h-5" />
                  Download Numbered PDF
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-8 py-4 border-2 border-gray-100"
                >
                  Number Another
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50 p-4 rounded-t-2xl border-x border-t border-gray-100">
                <h3 className="text-gray-700 font-semibold flex items-center gap-2 text-sm uppercase tracking-wider">
                  Document Preview
                </h3>
              </div>
              <div className="bg-white rounded-b-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[500px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Simple icon for local use since we replaced ToolPlaceholder
const FileText = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
  </svg>
);

export default AddPageNumbersPage;
