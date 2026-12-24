'use client';

import React from 'react';
import { Terminal, Code, ArrowRight } from 'lucide-react';

const ApiDocsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <div className="flex flex-col md:flex-row gap-12 items-center mb-16">
         <div className="md:w-1/2">
            <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-6">
              PDFNow API
            </h1>
            <p className="text-xl text-text-secondary mb-8">
              Integrate powerful PDF capabilities directly into your applications. Fast, reliable, and developer-friendly.
            </p>
            <button className="btn bg-black text-white px-8 py-3 flex items-center gap-2 hover:bg-gray-800">
               <Code size={20} /> Get API Key
            </button>
         </div>
         <div className="md:w-1/2 bg-gray-900 rounded-xl p-6 shadow-2xl text-gray-300 font-mono text-sm overflow-hidden">
            <div className="flex gap-2 mb-4">
               <div className="w-3 h-3 rounded-full bg-red-500"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
               <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <p><span className="text-purple-400">const</span> pdfnow = <span className="text-purple-400">require</span>(<span className="text-green-400">&apos;pdfnow-sdk&apos;</span>);</p>
            <p className="mt-4"><span className="text-gray-500">{'// Merge two files'}</span></p>
            <p><span className="text-purple-400">await</span> pdfnow.merge({'{'}</p>
            <p className="pl-4">files: [<span className="text-green-400">&apos;file1.pdf&apos;</span>, <span className="text-green-400">&apos;file2.pdf&apos;</span>]</p>
            <p>{'}'});</p>
         </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
         <div className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
            <Terminal className="text-primary-blue mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Rest API</h3>
            <p className="text-gray-600 mb-4">Standard HTTP methods for universal compatibility.</p>
            <a href="#" className="text-primary-blue font-medium flex items-center gap-1">Read Docs <ArrowRight size={16}/></a>
         </div>
         <div className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
            <Code className="text-purple-600 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Node.js SDK</h3>
            <p className="text-gray-600 mb-4">Native library for server-side Javascript integration.</p>
            <a href="#" className="text-purple-600 font-medium flex items-center gap-1">View on NPM <ArrowRight size={16}/></a>
         </div>
         <div className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
            <div className="text-green-600 font-bold text-2xl mb-4">PHP</div>
            <h3 className="text-xl font-bold mb-2">PHP Library</h3>
            <p className="text-gray-600 mb-4">Easily integrate PDF processing in your PHP apps.</p>
            <a href="#" className="text-green-600 font-medium flex items-center gap-1">Download ZIP <ArrowRight size={16}/></a>
         </div>
      </div>
    </div>
  );
};

export default ApiDocsPage;
