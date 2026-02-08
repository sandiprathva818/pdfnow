'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFProcessor from '@/lib/pdf-processor';
import { Lock, Download, ArrowRight, Shield } from 'lucide-react';

const ProtectPDFPage: React.FC = () => {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    if (password.length < 3) {
      alert("Password is too short.");
      return;
    }

    setProcessing(true);

    try {
      const processor = PDFProcessor.getInstance();
      const blob = await processor.protectPDF(file.file, password);
      const newFile = new File([blob], `protected_${file.name}`, { type: 'application/pdf' });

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
      alert('Failed to protect PDF.');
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
            Protect PDF
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Encrypt your PDF with a password to prevent unauthorized access.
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
                       <Shield className="w-12 h-12 text-primary-blue mx-auto mb-2" />
                       <h3 className="font-bold text-lg">{file.name}</h3>
                    </div>

                    <div className="space-y-4">
                       <div>
                          <label className="block text-sm font-medium mb-1">Set Password</label>
                          <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-blue outline-none"
                            placeholder="Enter password"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-medium mb-1">Repeat Password</label>
                          <input 
                            type="password" 
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary-blue outline-none"
                            placeholder="Confirm password"
                          />
                       </div>

                       <button
                         onClick={handleProcess}
                         disabled={processing}
                         className="w-full btn bg-primary-blue text-white hover:bg-blue-700 py-3 mt-4"
                       >
                          {processing ? 'Protecting...' : 'Protect PDF'}
                       </button>
                    </div>
                </div>
             ) : (
                <div className="bg-white rounded-xl shadow-strong p-12 text-center animate-fade-in max-w-2xl mx-auto">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">PDF Protected!</h2>
                    <button onClick={handleDownload} className="btn bg-primary-blue text-white px-8 py-3 flex items-center gap-2 justify-center mx-auto">
                       <Download /> Download Protected PDF
                    </button>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProtectPDFPage;
