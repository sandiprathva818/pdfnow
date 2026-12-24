'use client';

import React from 'react';
import Link from 'next/link';
import TrustBadges from './TrustBadges';

const Footer: React.FC = () => {
  const footerLinks = [
    {
      title: 'Tools',
      links: [
        { name: 'Merge PDF', href: '/merge-pdf' },
        { name: 'Split PDF', href: '/split-pdf' },
        { name: 'Compress PDF', href: '/compress-pdf' },
        { name: 'PDF to Word', href: '/pdf-to-word' },
        { name: 'Edit PDF', href: '/edit-pdf' },
      ],
    },
    {
      title: 'Company',
      links: [
        { name: 'About', href: '/about' },
        { name: 'Security', href: '/security' },
        { name: 'Help Center', href: '/help' },
        { name: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Cookie Policy', href: '/cookies' },
      ],
    },
  ];

  return (
    <footer className="bg-white border-t border-slate-200/80 mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 pb-12 border-b border-slate-100">
          <div className="col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
              </div>
              <span className="text-[17px] font-bold tracking-tight text-slate-900">
                PDF<span className="text-blue-600">Now</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Fast, browser-native PDF tools built for everyday document workflows without watermarks or clutter.
            </p>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title} className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="py-6 border-b border-slate-100 flex flex-col items-center">
          <TrustBadges className="py-2" />
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400">
            © 2026 PDFNow. All rights reserved.
          </p>
          <p className="text-xs text-slate-400 font-mono">
            256-bit TLS · ISO PDF Standard
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
