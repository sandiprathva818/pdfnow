'use client';

import React, { useState } from 'react';
import { PDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { Image as ImageIcon, Download, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

const PdfToJpgPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toolInfo = TOOLS.find(t => t.id === 'pdf-to-jpg')!;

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
      setErrorMessage(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setErrorMessage(null);

    try {
      const processor = PDFProcessor.getInstance();
      const imgs = await processor.convertToImages(file.file, 'jpeg');
      setImages(imgs);
      setProcessed(true);
    } catch (error: any) {
      console.error('Error converting PDF to JPG:', error);
      setErrorMessage(error?.message || 'Failed to convert PDF to JPG. The file may be encrypted.');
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
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
      {!file ? (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
          <FileUpload multiple={false} onFilesSelected={handleFilesSelected} />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto">
          {!processed ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 max-w-md mx-auto text-center">
              <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center mx-auto mb-4 text-amber-600">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base text-slate-900 truncate" title={file.name}>{file.name}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">{(file.size / 1024 / 1024).toFixed(2)} MB</p>

              {errorMessage && (
                <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 text-left">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={processing}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white py-3 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Converting to JPG...
                    </>
                  ) : (
                    <>
                      Convert to JPG
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setFile(null); setErrorMessage(null); }}
                  className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                >
                  Choose a different file
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">PDF Converted to JPG</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{images.length} page images ready to download</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setFile(null); setProcessed(false); setImages([]); }}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start sm:self-auto"
                >
                  Convert Another PDF
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col gap-3">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      <img src={img} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-600">Page {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleDownloadImage(img, idx)}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Download size={13} /> Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
};

export default PdfToJpgPage;
