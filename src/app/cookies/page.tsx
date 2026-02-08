'use client';

import React from 'react';

const CookiesPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold text-text-primary mb-8">Cookie Policy</h1>
      
      <div className="prose prose-lg text-gray-700 max-w-none space-y-6">
        <p>This Cookie Policy explains how PDFNow uses cookies and similar technologies.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">What are cookies?</h3>
        <p>Cookies are small text files stored on your device when you visit a website. They help the website remember your actions and preferences.</p>
        
        <h3 className="text-2xl font-bold text-gray-900">How we use cookies</h3>
        <ul className="list-disc pl-6 space-y-2">
           <li><strong>Essential Cookies:</strong> Required for the website to function properly (e.g., keeping you logged in).</li>
           <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with our site.</li>
           <li><strong>Advertising Cookies:</strong> Used to deliver relevant advertisements.</li>
        </ul>
        
        <h3 className="text-2xl font-bold text-gray-900">Managing Cookies</h3>
        <p>You can control and/or delete cookies as you wish using your browser settings. Note that disabling cookies may affect some website functionality.</p>
      </div>
    </div>
  );
};

export default CookiesPage;
