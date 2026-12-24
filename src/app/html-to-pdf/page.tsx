'use client';

import React, { useState } from 'react';
import { ProcessedPDFFile } from '@/types';
import PDFPreview from '@/components/PDFPreview';
import { Download, Globe, Code, ArrowRight, RefreshCw, CheckCircle2, AlertCircle, Terminal, Layout } from 'lucide-react';
import PDFProcessor from '@/lib/pdf-processor';
import ToolPageLayout from '@/components/ToolPageLayout';
import { TOOLS } from '@/lib/tools';
import { motion, AnimatePresence } from 'framer-motion';

const HTMLToPDFPage: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState('');
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'url' | 'html'>('url');
  const [processing, setProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedPDFFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toolInfo = TOOLS.find(t => t.id === 'html-to-pdf')!;

  const handleConvert = async () => {
    let contentToConvert = htmlContent;
    setError(null);

    if (mode === 'url') {
      if (!url) {
        setError('Please enter a valid URL to proceed');
        return;
      }
      setProcessing(true);
      try {
        const response = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch the URL content.');
        }
        contentToConvert = await response.text();
      } catch (err: any) {
        setProcessing(false);
        setError(err.message || 'Connection restricted. This URL might be protected or block scraping. Try pasting the raw HTML instead.');
        return;
      }
    }

    if (!contentToConvert) {
      setError('Initialization failed. Please provide valid HTML content.');
      return;
    }

    setProcessing(true);
    
    try {
      const processor = PDFProcessor.getInstance();
      const pdfBlob = await processor.htmlToPDF(contentToConvert);
      const pdfFile = new File([pdfBlob], `web_capture_${Date.now()}.pdf`, { type: 'application/pdf' });
      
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
      console.error('Error converting HTML to PDF:', error);
      setError('Document generation failed. Please ensure the HTML structure is valid.');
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
    setProcessedFile(null);
    setError(null);
  };

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      toolId={toolInfo.id}
    >
        {!processedFile ? (
          <div className="max-w-5xl mx-auto space-y-10">
            {/* Mode Switcher */}
            <div className="flex justify-center">
              <div className="bg-gray-100/50 p-1.5 rounded-2xl flex gap-2 backdrop-blur-sm border border-gray-100/50">
                <button
                  onClick={() => setMode('url')}
                  className={`flex items-center gap-3 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                    mode === 'url' ? 'bg-white text-blue-600 shadow-md ring-1 ring-black/[0.02]' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Globe size={18} />
                  By URL
                </button>
                <button
                  onClick={() => setMode('html')}
                  className={`flex items-center gap-3 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                    mode === 'html' ? 'bg-white text-blue-600 shadow-md ring-1 ring-black/[0.02]' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Code size={18} />
                  Raw HTML
                </button>
              </div>
            </div>

            <div className="bg-white/50 rounded-[2.5rem] shadow-sm p-10 md:p-14 border border-white/50 transition-all relative overflow-hidden">
               {/* Decorative background pulse */}
               <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mb-10 p-5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-4 text-rose-500"
                  >
                    <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <p className="text-xs font-bold uppercase tracking-widest leading-relaxed">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {mode === 'url' ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Globe className="w-5 h-5 text-blue-600" />
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Source Webpage URL</label>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input
                      type="url"
                      placeholder="https://example.com/page-to-capture"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="flex-1 px-8 py-5 bg-white border border-gray-100/80 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium text-gray-700 placeholder:text-gray-300 shadow-sm"
                    />
                  </div>
                  <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest pl-2">
                    Note: Restricted domains may require manual HTML input for capture.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Terminal className="w-5 h-5 text-blue-600" />
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Semantic HTML Code</label>
                  </div>
                  <div className="relative group">
                    <textarea
                      placeholder="<div><h1>Custom Report</h1><p>Rendered via PDFNow Engine</p></div>"
                      value={htmlContent}
                      onChange={(e) => setHtmlContent(e.target.value)}
                      rows={12}
                      className="w-full px-10 py-8 bg-gray-900 border border-gray-800 rounded-[2rem] focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-mono text-sm text-blue-100 placeholder:text-gray-700 shadow-2xl selection:bg-blue-600"
                    />
                    <div className="absolute top-6 right-6 px-3 py-1 bg-gray-800 rounded-lg text-[8px] font-black text-gray-500 uppercase tracking-widest border border-gray-700">Source Editor</div>
                  </div>
                </div>
              )}

              <div className="mt-14 flex justify-center">
                <button
                  onClick={handleConvert}
                  disabled={processing}
                  className="btn btn-primary bg-blue-600 hover:bg-blue-700 px-16 py-6 text-xl flex items-center gap-5 disabled:opacity-50 shadow-[0_25px_50px_-12px_rgba(37,99,235,0.4)] transition-all group active:scale-95"
                >
                  {processing ? (
                    <>
                      <RefreshCw className="w-7 h-7 animate-spin" />
                      Capturing Viewport...
                    </>
                  ) : (
                    <>
                      Convert to PDF
                      <ArrowRight className="w-7 h-7 group-hover:translate-x-1.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
            {/* Success State */}
            <div className="max-w-3xl mx-auto text-center bg-white/50 backdrop-blur-xl rounded-[3rem] shadow-sm p-14 border border-white/50 relative overflow-hidden">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />

              <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 relative z-10">
                <CheckCircle2 size={48} className="text-white" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight relative z-10">
                Capture Complete!
              </h2>
              <p className="text-gray-500 text-lg mb-12 font-medium relative z-10 leading-relaxed">
                Your web content has been successfully rendered into a high-fidelity PDF document.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 px-12 py-5 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-widest shadow-xl shadow-emerald-500/10 active:scale-95 transition-all"
                >
                  <Download size={24} />
                  Download
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary px-12 py-5 border-gray-100 hover:bg-gray-50 text-gray-600 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                >
                  Convert More
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="max-w-5xl mx-auto">
              <div className="bg-gray-50/50 px-10 py-6 border-b border-gray-100/50 rounded-t-[2.5rem] border-x border-t flex items-center gap-4">
                <Layout size={20} className="text-blue-600" />
                <h3 className="text-gray-900 font-black text-xs uppercase tracking-[0.2em]">
                  Generated PDF Preview
                </h3>
              </div>
              <div className="bg-white/40 backdrop-blur-xl rounded-b-[2.5rem] shadow-xl border border-gray-100/50 p-10 min-h-[600px]">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default HTMLToPDFPage;
