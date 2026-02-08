'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import TrustBadges from './TrustBadges';

const Footer: React.FC = () => {
  const footerLinks = [
    {
      title: 'Solutions',
      links: [
        { name: 'Merge PDF', href: '/merge-pdf' },
        { name: 'Split PDF', href: '/split-pdf' },
        { name: 'Compress PDF', href: '/compress-pdf' },
        { name: 'Word to PDF', href: '/word-to-pdf' },
      ]
    },
    {
      title: 'Resources',
      links: [
        { name: 'Help Center', href: '/help' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy', href: '/privacy' },
        { name: 'Terms', href: '/terms' },
        { name: 'Cookies', href: '/cookies' },
      ]
    }
  ];

  return (
    <footer className="footer bg-gray-50/50 border-t border-gray-100 mt-20">
      <div className="container mx-auto px-6 py-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-16">
          <div className="col-span-2 space-y-6">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-primary-blue rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-xl font-black text-gray-900">PDFNow</span>
            </Link>
            <p className="text-sm font-medium text-gray-500 leading-relaxed max-w-xs">
              The world's most powerful and easy-to-use PDF toolset. Built for speed, security, and simplicity.
            </p>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title} className="space-y-6">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">
                {section.title}
              </h3>
              <ul className="space-y-4">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm font-semibold text-gray-600 hover:text-primary-blue transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 mb-16 border-t border-gray-100 flex flex-col items-center">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Trusted & Secure PDF Processing</p>
          <TrustBadges />
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-gray-400">
            © 2026 PDFNow. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600/60 flex items-center gap-2">
              <Sparkles className="w-3 h-3" />
              Better PDFs, Faster results
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;