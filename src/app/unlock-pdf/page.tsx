'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Unlock, Download, ArrowRight } from 'lucide-react';

const UnlockPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [password, setPassword] = useState('');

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
      setProcessedFile(null);
    }
  };

  const handleProcess = async () => {
    if (!file) return;
    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const blob = await processor.unlockPDF(file.file, password);
      const newFile = new File([blob], `unlocked_${file.name}`, { type: 'application/pdf' });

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
      alert('Failed to unlock PDF. Is the password correct?');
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
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
            Unlock PDF
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Remove PDF password security, giving you the freedom to use your PDFs as you want.
          </p>
        </div>

        {!file ? (
           <div className="max-w-2xl mx-auto">
            <FileUpload multiple={false} onFilesSelected={handleFilesSelected} />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
             {!processedFile ? (
                <div className="bg-white rounded-xl shadow-strong p-8 max-w-md mx-auto">
                    <div className="text-center mb-6">
                       <Unlock className="w-12 h-12 text-primary-coral mx-auto mb-2" />
                       <h3 className="font-bold text-lg">{file.name}</h3>
                    </div>

                    <div className="space-y-4">
                       <div>
                          <label className="block text-sm font-medium mb-1">Enter Password</label>
                          <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-coral outline-none"
                            placeholder="Password"
                          />
                       </div>

                       <button
                         onClick={handleProcess}
                         disabled={processing}
                         className="w-full btn bg-primary-coral text-white hover:bg-red-500 py-3 mt-4"
                       >
                          {processing ? 'Unlocking...' : 'Unlock PDF'}
                       </button>
                    </div>
                </div>
             ) : (
                <div className="bg-white rounded-xl shadow-strong p-12 text-center animate-fade-in max-w-2xl mx-auto">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Unlock className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">PDF Unlocked!</h2>
                    <button onClick={handleDownload} className="btn bg-primary-coral text-white px-8 py-3 flex items-center gap-2 justify-center mx-auto">
                       <Download /> Download Unlocked PDF
                    </button>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UnlockPDFPage;
