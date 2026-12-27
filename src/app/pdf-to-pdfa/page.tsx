'use client';

import React, { useState } from 'react';
import { PDFFile, ProcessedPDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import { Download, ArrowRight, RefreshCw, CheckCircle2, Archive, AlertCircle } from 'lucide-react';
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const toolInfo = TOOLS.find(t => t.id === 'pdf-to-pdfa')!;

  const handleFilesSelected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    setFile(newFiles[0]);
    setErrorMessage(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setProcessing(true);
    setErrorMessage(null);
    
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
    } catch (error: any) {
      console.error('Error converting to PDF/A:', error);
      setErrorMessage(error?.message || 'Failed to convert to PDF/A. The file may be encrypted.');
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
    setErrorMessage(null);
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
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                <FileUpload
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="bg-blue-50/60 rounded-xl p-4 border border-blue-100">
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed mb-2">
                    PDF/A is an ISO-standardized version of PDF specialized for archiving and long-term preservation of electronic documents.
                  </p>
                  <p className="text-slate-900 font-semibold text-xs sm:text-sm">
                    Select a conformance level below:
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    PDF/A Conformance Level
                  </label>
                  <select 
                    value={selectedLevel.id}
                    onChange={(e) => {
                      const level = CONFORMANCE_LEVELS.find(l => l.id === e.target.value);
                      if (level) setSelectedLevel(level);
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 font-medium focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all cursor-pointer"
                  >
                    {CONFORMANCE_LEVELS.map(level => (
                      <option key={level.id} value={level.id}>{level.label}</option>
                    ))}
                  </select>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 space-y-2">
                    <p className="text-slate-700 text-xs font-medium">
                      {selectedLevel.description}
                    </p>
                    <ul className="space-y-1.5">
                      {selectedLevel.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {errorMessage && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <Archive className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 text-sm truncate" title={file.name}>{file.name}</h3>
                      <p className="text-xs text-slate-500">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2.5">
                    <button 
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors"
                    >
                      Change File
                    </button>
                    <button
                      type="button"
                      onClick={handleProcess}
                      disabled={processing}
                      className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
                    >
                      {processing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        <>
                          Convert to PDF/A
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl mx-auto text-center bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-sm animate-fade-in">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                PDF/A Ready
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your document has been converted to {selectedLevel.label} archival standards.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF/A
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-slate-700 font-semibold text-sm transition-colors"
                >
                  Convert Another
                </button>
              </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default PDFtoPDFAPage;
