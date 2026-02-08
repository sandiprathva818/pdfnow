'use client';

import React from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

const FaqItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
       <button 
         onClick={() => setIsOpen(!isOpen)}
         className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors text-left"
       >
         <span className="font-semibold text-gray-800">{question}</span>
         {isOpen ? <ChevronUp size={20} className="text-gray-500" /> : <ChevronDown size={20} className="text-gray-500" />}
       </button>
       {isOpen && (
         <div className="p-4 bg-gray-50 border-t border-gray-100 text-gray-600">
           {answer}
         </div>
       )}
    </div>
  );
};

const HelpPage: React.FC = () => {
  const faqs = [
    { question: "Is PDFNow free?", answer: "Yes! PDFNow is completely free to use for all basic PDF operations." },
    { question: "Are my files safe?", answer: "Absolutely. All files are processed client-side or securely transmitted and automatically deleted from our servers after processing. We do not keep your files." },
    { question: "How do I merge PDFs?", answer: "Simply go to the Merge PDF tool, upload your files, arrange them in the order you want, and click 'Merge PDF'." },
    { question: "Can I use PDFNow on mobile?", answer: "Yes, our website is fully responsive and works great on mobile devices and tablets." },
    { question: "Does PDFNow support OCR?", answer: "Yes! Our OCR tool allows you to extract searchable text from scanned PDFs and images directly in your browser." },
  ];

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
           <HelpCircle className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-4xl font-bold text-text-primary mb-4">Help Center</h1>
        <p className="text-lg text-text-secondary">
          Find answers to frequently asked questions.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
           <FaqItem key={idx} {...faq} />
        ))}
      </div>
    </div>
  );
};

export default HelpPage;
