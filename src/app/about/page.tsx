'use client';

import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold text-text-primary mb-8 text-center">About PDFNow</h1>
      
      <div className="prose prose-lg mx-auto text-gray-600 space-y-6">
        <p>
          Welcome to <span className="font-bold text-primary-blue">PDFNow</span>, your number one source for all things PDF. We&apos;re dedicated to giving you the very best of PDF tools, with a focus on simplicity, speed, and security.
        </p>
        <p>
          Founded in 2026, PDFNow has come a long way from its beginnings. When we first started out, our passion for making PDF tools accessible to everyone drove us to do tons of research so that PDFNow can offer you the world&apos;s most advanced online PDF converter. We now serve customers all over the world and are thrilled that we&apos;re able to turn our passion into our own website.
        </p>
        <p>
          We hope you enjoy our products as much as we enjoy offering them to you. If you have any questions or comments, please don&apos;t hesitate to contact us.
        </p>

        <div className="mt-12 p-8 bg-gray-50 rounded-2xl border border-gray-100">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Our Mission</h3>
          <p>
            To provide completely free, accessible, and top-quality PDF tools to everyone, everywhere. We believe that managing documents should be easy and efficient, not a hassle.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
