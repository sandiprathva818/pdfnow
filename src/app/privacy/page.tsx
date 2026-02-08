'use client';

import React from 'react';

const PrivacyPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold text-text-primary mb-8">Privacy Policy</h1>
      <p className="text-gray-500 mb-8">Last Updated: February 2026</p>
      
      <div className="prose prose-lg text-gray-700 max-w-none space-y-6">
        <p>At PDFNow, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your information.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">1. Information We Collect</h3>
        <p>We collect minimal information necessary to provide our services. When you upload files for processing, we access them solely for the purpose of the requested operation. We do not store your files permanently.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">2. File Security</h3>
        <p>Your files are processed securely. Uploaded files are automatically deleted from our servers within 2 hours of processing. We do not look at, copy, or share your file content.</p>
        <p className="font-bold border-l-4 border-primary-blue pl-4 py-2 bg-blue-50/50 rounded-r-xl">
          Uploaded files are processed securely and are not shared with third parties. Files are not permanently stored and are automatically deleted after processing.
        </p>
        
        <h3 className="text-2xl font-bold text-gray-900">3. Cookies</h3>
        <p>We use cookies to improve your experience and analyze website traffic. You can control cookie preferences through your browser settings.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">4. Third-Party Services</h3>
        <p>We may use third-party tools for analytics (like Google Analytics) or advertising. These services may collect anonymous usage data.</p>
      </div>
    </div>
  );
};

export default PrivacyPage;
