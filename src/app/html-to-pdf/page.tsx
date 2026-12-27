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
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Mode Switcher */}
            <div className="flex justify-center">
              <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => { setMode('url'); setError(null); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-xs transition-all ${
                    mode === 'url' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Globe size={15} />
                  From URL
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('html'); setError(null); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-xs transition-all ${
                    mode === 'html' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Code size={15} />
                  Raw HTML
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 border border-slate-200/80">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mb-6 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-rose-600" />
                    <p className="text-xs font-medium leading-relaxed">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {mode === 'url' ? (
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <Globe className="w-4 h-4 text-blue-600" />
                    Webpage URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/page-to-capture"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 outline-none transition-all text-sm text-slate-900 placeholder:text-slate-400"
                  />
                  <p className="text-xs text-slate-500">
                    Pages behind logins or anti-bot walls may require pasting raw HTML instead.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <Terminal className="w-4 h-4 text-blue-600" />
                    HTML Markup
                  </label>
                  <textarea
                    placeholder="<div><h1>Custom Report</h1><p>Rendered via PDFNow</p></div>"
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-mono text-xs sm:text-sm text-slate-100 placeholder:text-slate-500"
                  />
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={processing}
                  className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                >
                  {processing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Converting to PDF...
                    </>
                  ) : (
                    <>
                      Convert to PDF
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
            <div className="max-w-xl mx-auto text-center bg-white rounded-2xl shadow-sm p-6 sm:p-10 border border-slate-200/80">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-2">
                PDF Generated
              </h2>
              <p className="text-slate-500 text-sm mb-8">
                Your web content has been converted into a PDF document.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="bg-slate-900 hover:bg-slate-800 px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-colors"
                >
                  <Download size={18} />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
                >
                  Convert Another
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="bg-slate-50/70 px-5 py-3.5 border-b border-slate-200/80 flex items-center gap-2.5">
                <Layout size={16} className="text-blue-600" />
                <h3 className="text-slate-800 font-semibold text-xs">
                  Generated PDF Preview
                </h3>
              </div>
              <div className="p-4 sm:p-6">
                <PDFPreview file={processedFile} />
              </div>
            </div>
          </div>
        )}
    </ToolPageLayout>
  );
};

export default HTMLToPDFPage;
