'use client';

import React, { useState } from 'react';
import { PDFFile } from '@/types';
import FileUpload from '@/components/FileUpload';
import PDFPreview from '@/components/PDFPreview';
import { RefreshCw, FileText, ArrowLeftRight, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';

const ComparePDFPage: React.FC = () => {
  const [file1, setFile1] = useState<PDFFile | null>(null);
  const [file2, setFile2] = useState<PDFFile | null>(null);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<{
    file1Info: any;
    file2Info: any;
    differences: string[];
  } | null>(null);

  const handleFile1Selected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const f = newFiles[0];
    setFile1({
      id: '1',
      name: f.name,
      size: f.size,
      lastModified: new Date(f.lastModified),
      file: f,
    });
  };

  const handleFile2Selected = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const f = newFiles[0];
    setFile2({
      id: '2',
      name: f.name,
      size: f.size,
      lastModified: new Date(f.lastModified),
      file: f,
    });
  };

  const handleCompare = async () => {
    if (!file1 || !file2) return;
    
    setComparing(true);
    try {
      const processor = PDFProcessor.getInstance();
      const result = await processor.comparePDF(file1.file, file2.file);
      setComparisonResult(result);
    } catch (error) {
      console.error('Error comparing PDFs:', error);
      alert('Failed to compare PDFs. Ensure both files are valid.');
    } finally {
      setComparing(false);
    }
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setComparisonResult(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-slate-900 tracking-tight mb-2">
            Compare PDF
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload two PDF files to see visual and structural differences side-by-side.
          </p>
        </div>

        {!comparisonResult ? (
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {/* File 1 Upload */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider text-sm">
                  <div className="w-6 h-6 bg-primary-blue text-white rounded-full flex items-center justify-center text-xs">1</div>
                  Original PDF
                </h3>
                {!file1 ? (
                  <FileUpload multiple={false} onFilesSelected={handleFile1Selected} />
                ) : (
                  <div className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-primary-blue" />
                        <div>
                          <p className="font-bold text-gray-800 text-sm truncate max-w-[200px]">{file1.name}</p>
                          <p className="text-xs text-gray-400">{(file1.size / 1024).toFixed(1)} KB</p>
                        </div>
                     </div>
                     <button onClick={() => setFile1(null)} className="text-xs font-bold text-red-400 hover:text-red-500">Change</button>
                  </div>
                )}
              </div>

              {/* File 2 Upload */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider text-sm">
                  <div className="w-6 h-6 bg-primary-blue text-white rounded-full flex items-center justify-center text-xs">2</div>
                  Compared PDF
                </h3>
                {!file2 ? (
                  <FileUpload multiple={false} onFilesSelected={handleFile2Selected} />
                ) : (
                  <div className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-primary-blue" />
                        <div>
                          <p className="font-bold text-gray-800 text-sm truncate max-w-[200px]">{file2.name}</p>
                          <p className="text-xs text-gray-400">{(file2.size / 1024).toFixed(1)} KB</p>
                        </div>
                     </div>
                     <button onClick={() => setFile2(null)} className="text-xs font-bold text-red-400 hover:text-red-500">Change</button>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleCompare}
              disabled={comparing || !file1 || !file2}
              className="btn btn-primary bg-primary-blue text-white hover:bg-blue-700 w-full py-4 text-xl flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-primary-blue/20 max-w-md mx-auto"
            >
              {comparing ? (
                <>
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  Analyzing Documents...
                </>
              ) : (
                <>
                  <ArrowLeftRight className="w-6 h-6" />
                  Compare Files
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-12 animate-fade-in">
             {/* Analysis Summary */}
             <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                      <Info className="w-6 h-6 text-primary-blue" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-bold text-gray-800">Comparison Summary</h2>
                      <p className="text-gray-500">Structural analysis between documents</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                   <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Original File</p>
                      <p className="font-bold text-gray-800 truncate">{comparisonResult.file1Info.name}</p>
                      <div className="mt-2 flex gap-4 text-xs">
                         <span><strong>Pages:</strong> {comparisonResult.file1Info.pages}</span>
                         <span><strong>Size:</strong> {(comparisonResult.file1Info.size / 1024).toFixed(1)} KB</span>
                      </div>
                   </div>
                   <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Compared File</p>
                      <p className="font-bold text-gray-800 truncate">{comparisonResult.file2Info.name}</p>
                      <div className="mt-2 flex gap-4 text-xs">
                         <span><strong>Pages:</strong> {comparisonResult.file2Info.pages}</span>
                         <span><strong>Size:</strong> {(comparisonResult.file2Info.size / 1024).toFixed(1)} KB</span>
                      </div>
                   </div>
                </div>

                {comparisonResult.differences.length > 0 ? (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-amber-600 flex items-center gap-2">
                       <AlertCircle className="w-4 h-4" /> Detected Differences:
                    </h3>
                    <ul className="space-y-2">
                       {comparisonResult.differences.map((diff, i) => (
                         <li key={i} className="text-sm text-gray-600 bg-amber-50 p-3 rounded-xl border border-amber-100 flex gap-3 italic">
                           • {diff}
                         </li>
                       ))}
                    </ul>
                  </div>
                ) : (
                  <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-green-600" />
                     <p className="text-sm text-green-700 font-medium">No structural differences detected. The documents appear identical.</p>
                  </div>
                )}
                
                <button 
                  onClick={handleReset}
                  className="mt-8 text-sm font-bold text-gray-400 hover:text-primary-blue transition-colors flex items-center gap-2"
                >
                   <RefreshCw className="w-4 h-4" /> Compare new documents
                </button>
             </div>

             {/* Side-by-Side Preview */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <p className="text-center font-bold text-gray-500 uppercase text-xs">Document A (Left)</p>
                   <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden min-h-[600px]">
                      <PDFPreview file={{ ...file1!, processingStatus: 'completed' } as any} />
                   </div>
                </div>
                <div className="space-y-4">
                   <p className="text-center font-bold text-gray-500 uppercase text-xs">Document B (Right)</p>
                   <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden min-h-[600px]">
                      <PDFPreview file={{ ...file2!, processingStatus: 'completed' } as any} />
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparePDFPage;
