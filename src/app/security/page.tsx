'use client';

import React from 'react';
import { Shield, Lock, Server } from 'lucide-react';

const SecurityPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold text-text-primary mb-8 text-center">Security at PDFNow</h1>
      <p className="text-xl text-text-secondary text-center max-w-2xl mx-auto mb-16">
         We use industry-standard security measures to keep your files safe and private.
      </p>
      
      <div className="grid md:grid-cols-3 gap-8 mb-16">
         <div className="text-center p-6 bg-white shadow-sm rounded-xl border">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-primary-blue">
               <Lock size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">HTTPS Encryption</h3>
            <p className="text-gray-600">All data transferred between your device and our servers is encrypted using 256-bit SSL.</p>
         </div>
         <div className="text-center p-6 bg-white shadow-sm rounded-xl border">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
               <Server size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Auto Deletion</h3>
            <p className="text-gray-600">Files are automatically removed from our servers after 2 hours. We never read your content.</p>
         </div>
         <div className="text-center p-6 bg-white shadow-sm rounded-xl border">
            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600">
               <Shield size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">ISO 27001</h3>
            <p className="text-gray-600">Our infrastructure adheres to strict security standards and compliance protocols.</p>
         </div>
      </div>

      <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100">
         <h3 className="text-2xl font-bold mb-4">Report a Vulnerability</h3>
         <p className="text-gray-700 mb-4">
            If you believe you have found a security vulnerability in PDFNow, please please let us know immediately.
         </p>
         <a href="/contact" className="text-primary-blue font-semibold hover:underline">Contact Security Team &rarr;</a>
      </div>
    </div>
  );
};

export default SecurityPage;
