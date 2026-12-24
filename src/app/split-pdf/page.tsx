'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import PDFProcessor from '@/lib/pdf-processor';
import { Scissors, Download, Trash2, ArrowRight } from 'lucide-react';

const SplitPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<ProcessedPDFFile[]>([]);
  const [splitMode, setSplitMode] = useState<'all' | 'ranges'>('all');
  const [ranges, setRanges] = useState<string>('1-1'); // Placeholder for simple range input

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length > 0) {
      const selectedFile = newFiles[0];
      setFile({
        id: Math.random().toString(36).substr(2, 9),
        name: selectedFile.name,
        size: selectedFile.size,
        lastModified: new Date(selectedFile.lastModified),
        file: selectedFile,
      });
      setProcessedFiles([]);
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const info = await processor.getPDFInfo(file.file);
      const totalPages = info.numPages;

      let pageRanges: number[][] = [];

      if (splitMode === 'all') {
        // Create a range for every single page
        for (let i = 1; i <= totalPages; i++) {
          pageRanges.push([i]);
        }
      } else {
        // Parse simple range string "1-5, 8, 10-12"
        // This is a basic parser. Robust parsing would be needed for production.
        // For now, let's just do a simple "1-total" split if logic is complex, 
        // or actually implement the parsing.
        
        // Simple implementation: Split by comma
        const parts = ranges.split(',');
        pageRanges = parts.map(part => {
          const [start, end] = part.trim().split('-').map(Number);
          if (end) {
             const range = [];
             for(let i=start; i<=end; i++) range.push(i);
             return range;
          } else {
             return [start];
          }
        }).filter(r => r.length > 0 && r.every(p => !isNaN(p) && p > 0 && p <= totalPages));
        
        if (pageRanges.length === 0) {
           alert("Invalid ranges. Please check valid page numbers.");
           setProcessing(false);
           return;
        }
      }

      const blobs = await processor.splitPDF(file.file, pageRanges);
      
      const newProcessedFiles: ProcessedPDFFile[] = blobs.map((blob, index) => {
         const rangeLabel = splitMode === 'all' ? `page_${index + 1}` : `split_${index + 1}`;
         const splitFile = new File([blob], `${file.name.replace('.pdf', '')}_${rangeLabel}.pdf`, { type: 'application/pdf' });
         return {
            id: Math.random().toString(36).substr(2, 9),
            name: splitFile.name,
            size: splitFile.size,
            lastModified: new Date(),
            file: splitFile,
            processingStatus: 'completed'
         };
      });

      setProcessedFiles(newProcessedFiles);
    } catch (error) {
      console.error('Error splitting PDF:', error);
      alert('Failed to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = (processedFile: ProcessedPDFFile) => {
    const url = URL.createObjectURL(processedFile.file);
    const link = document.createElement('a');
    link.href = url;
    link.download = processedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleDownloadAll = async () => {
    if (processedFiles.length === 0) return;
    if (processedFiles.length === 1) {
      handleDownload(processedFiles[0]);
      return;
    }

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const f of processedFiles) {
      zip.file(f.name, f.file);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${file?.name.replace(/\.pdf$/i, '') || 'split'}_pages.zip`;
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
            Split PDF
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Separate one page or a whole set for easy conversion into independent PDF files.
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
          <div className="max-w-4xl mx-auto">
             {!processedFiles.length ? (
                <div className="bg-white rounded-xl shadow-sm border border-border-subtle p-6">
                   <div className="flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-1/3">
                         <div className="bg-gray-100 p-3 rounded-lg">
                           <div className="text-center font-bold text-gray-700 mb-2 text-sm truncate" title={file.name}>{file.name}</div>
                           <PDFPreview file={file} className="h-48" />
                           <button onClick={() => setFile(null)} className="mt-3 text-red-500 hover:text-red-700 text-sm flex items-center justify-center w-full gap-2">
                              <Trash2 size={16} /> Remove File
                           </button>
                         </div>
                      </div>
                      
                      <div className="w-full md:w-2/3 min-h-[300px]">
                         <h3 className="text-lg font-semibold mb-3">Split Options</h3>
                         <div className="flex gap-3 mb-4">
                            <button 
                              className={`flex-1 p-3 border rounded-xl text-center text-sm font-semibold ${splitMode === 'all' ? 'border-primary-red bg-red-50 text-primary-red font-bold' : 'border-gray-200'}`}
                              onClick={() => setSplitMode('all')}
                            >
                               Extract All Pages
                            </button>
                            <button 
                              className={`flex-1 p-3 border rounded-xl text-center text-sm font-semibold ${splitMode === 'ranges' ? 'border-primary-red bg-red-50 text-primary-red font-bold' : 'border-gray-200'}`}
                              onClick={() => setSplitMode('ranges')}
                            >
                               Select Ranges
                            </button>
                         </div>

                         {splitMode === 'ranges' && (
                            <div className="mb-4">
                               <label className="block text-sm font-medium text-gray-700 mb-1">Page Ranges</label>
                               <input 
                                 type="text" 
                                 placeholder="e.g. 1-5, 8, 10-12" 
                                 className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent outline-none"
                                 value={ranges}
                                 onChange={(e) => setRanges(e.target.value)}
                               />
                               <p className="text-xs text-gray-500 mt-1">Format: 1-5, 8, 10-12 (Comma separated ranges)</p>
                            </div>
                         )}
                         
                         <div className="mt-6">
                           <button
                              onClick={handleSplit}
                              disabled={processing}
                              className="w-full btn bg-red-600 text-white py-4 text-lg flex items-center justify-center gap-2 rounded-xl font-bold shadow-lg opacity-100"
                            >
                              {processing ? (
                                <>
                                  <div className="loading-spinner w-5 h-5 border-white border-t-transparent"></div>
                                  Splitting PDF...
                                </>
                              ) : (
                                <>
                                  <Scissors className="w-5 h-5" />
                                  Split PDF <ArrowRight className="w-5 h-5" />
                                </>
                              )}
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
             ) : (
                <div className="text-center space-y-8 animate-fade-in">
                   <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                     <Scissors className="w-8 h-8 text-green-600" />
                   </div>
                   <h2 className="text-2xl font-bold">PDF Split Successfully!</h2>
                   <p className="text-gray-600">Your PDF has been split into {processedFiles.length} files.</p>
                   
                   <div className="bg-white p-6 rounded-xl border border-border-light max-h-96 overflow-y-auto">
                       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {processedFiles.map(f => (
                             <div key={f.id} className="p-3 border rounded-lg flex items-center justify-between hover:bg-gray-50">
                                <span className="truncate flex-1 text-left text-sm" title={f.name}>{f.name}</span>
                                <button onClick={() => handleDownload(f)} className="text-primary-blue hover:text-blue-700">
                                   <Download size={18} />
                                </button>
                             </div>
                          ))}
                       </div>
                   </div>

                   <div className="flex justify-center gap-4">
                      <button onClick={handleDownloadAll} className="btn btn-primary bg-primary-red hover:bg-red-700">
                         Download All
                      </button>
                       <button onClick={() => { setFile(null); setProcessedFiles([]); }} className="btn btn-secondary">
                         Split Another PDF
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

export default SplitPDFPage;
