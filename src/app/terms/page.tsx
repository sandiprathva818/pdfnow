'use client';

import React from 'react';

const TermsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold text-text-primary mb-8">Terms of Service</h1>
      <p className="text-gray-500 mb-8">Last Updated: February 2026</p>
       
       <div className="prose prose-lg text-gray-700 max-w-none space-y-6">
        <p>By accessing PDFNow, you agree to be bound by these Terms of Service.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">1. Use of Service</h3>
        <p>PDFNow grants you a limited, non-exclusive, non-transferable license to use our tools for personal or commercial purposes, subject to these terms.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">2. User Responsibility</h3>
        <p>You are responsible for the content of the files you process. You agree not to upload illegal, harmful, or malicious content.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">3. Limitation of Liability</h3>
        <p>PDFNow is provided &quot;as is&quot;. We are not liable for any damages arising from the use or inability to use our services, including data loss.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">4. Changes to Terms</h3>
        <p>We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of the new terms.</p>
      </div>
    </div>
  );
};

export default TermsPage;
