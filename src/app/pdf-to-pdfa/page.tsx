'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Archive } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';

const CONFORMANCE_LEVELS = [
  {
    id: 'pdf-a-1b',
    label: 'PDF/A-1b',
    description: 'Based on a PDF 1.4 (ISO 19005-1). Level B (basic) conformance requirements:',
    features: [
      'Metadata can be embedded',
      'Device-independent color spaces',
      'Fonts must be embedded',
      'Encryption is not allowed',
      'Audio and video are not allowed'
    ]
  },
  {
    id: 'pdf-a-2b',
    label: 'PDF/A-2b',
    description: 'Based on a PDF 1.7 (ISO 32000-1). Level B (basic) conformance requirements plus new features:',
    features: [
      'JPEG 2000 image compression',
      'Support for transparency effects and layers',
      'Embedding of OpenType fonts',
      'Provisions for digital signatures in accordance with the PDF Advanced Electronic Signatures',
      'The option of embedding PDF/A files to facilitate archiving of sets of documents with a single file'
    ]
  },
  {
    id: 'pdf-a-3b',
    label: 'PDF/A-3b',
    description: 'Based on a PDF 1.7 (ISO 32000-1). Level B (basic) conformance plus file embedding:',
    features: [
      'Allows embedding of any file format (XML, CSV, CAD, word processing, etc.)',
      'Enables hybrid documents where the PDF acts as the container',
      'Same features as PDF/A-2b otherwise'
    ]
  }
];

const PDFtoPDFAPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [selectedLevel, setSelectedLevel] = useState(CONFORMANCE_LEVELS[1]); // Default to PDF/A-2b
  
  const toolInfo = TOOLS.find(t => t.id === 'pdf-to-pdfa')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    setFile(newFiles[0]);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const pdfBlob = await processor.convertToPDFA(file, { level: selectedLevel.id });
      const pdfFile = new File([pdfBlob], file.name.replace('.pdf', '') + '_pdfa.pdf', { type: 'application/pdf' });
      
      const result: ProcessedPDFFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: pdfFile.name,
        size: pdfFile.size,
        lastModified: new Date(pdfFile.lastModified),
        file: pdfFile,
        processingStatus: 'completed',
      };
      
      setProcessedFile(result);
    } catch (error) {
      console.error('Error converting to PDF/A:', error);
      alert('Failed to convert to PDF/A. The file might be protected or incompatible.'); 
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

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-3xl mx-auto">
            {!file ? (
              <FileUpload
                multiple={false}
                onFilesSelected={handleFilesSelected}
              />
            ) : (
              <div className="animate-fade-in space-y-8">
                {/* Conformance Info Box (Matches Image 2) */}
                <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100/50">
                  <p className="text-gray-700 leading-relaxed mb-4">
                    PDF/A is an ISO-standardized version of the Portable Document Format (PDF) specialized for use in the archiving and long-term preservation of electronic documents.
                  </p>
                  <p className="text-gray-900 font-bold">
                    Choose with what conformance level you want to convert your document:
                  </p>
                </div>

                {/* Level Selection Section */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-black text-gray-900 uppercase tracking-widest">
                      Set the PDF/A conformance level
                    </label>
                    <div className="relative">
                      <select 
                        value={selectedLevel.id}
                        onChange={(e) => {
                          const level = CONFORMANCE_LEVELS.find(l => l.id === e.target.value);
                          if (level) setSelectedLevel(level);
                        }}
                        className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-gray-900 font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer shadow-sm"
                      >
                        {CONFORMANCE_LEVELS.map(level => (
                          <option key={level.id} value={level.id}>{level.label}</option>
                        ))}
                      </select>
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <RefreshCw className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Level Details */}
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-gray-500 text-sm font-medium">
                      {selectedLevel.description}
                    </p>
                    <ul className="space-y-2">
                      {selectedLevel.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Vertical Divider */}
                <div className="h-px bg-gray-100" />

                {/* File Preview and Process Button */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                      <Archive className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{file.name}</h3>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-wider italic">
                        {(file.size / 1024).toFixed(1)} KB • READY
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={handleReset}
                      className="p-3 rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
                      title="Remove file"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                    <button
                      onClick={handleProcess}
                      disabled={processing}
                      className="btn bg-[#e53935] hover:bg-[#d32f2f] text-white px-8 py-4 text-lg font-black uppercase tracking-widest flex items-center gap-3 shadow-xl shadow-red-500/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {processing ? (
                        <>
                          <RefreshCw className="w-6 h-6 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        <>
                          Convert to PDF/A
                          <ArrowRight className="w-6 h-6" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center bg-white/50 rounded-[3rem] p-12 border border-white/50 shadow-sm animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
              
              <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight relative z-10">
                Archival Ready!
              </h2>
              <p className="text-gray-500 text-lg mb-10 font-medium relative z-10">
                Your document has been converted to {selectedLevel.label} standards for permanent archiving.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-blue-600 hover:bg-blue-700 px-10 py-5 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-widest shadow-xl shadow-blue-500/10 active:scale-95 transition-all"
                >
                  <Download className="w-6 h-6" />
                  Download
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-10 py-5 border-gray-100 hover:bg-gray-50 text-gray-600 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                >
                  Convert New
                </button>
              </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default PDFtoPDFAPage;
