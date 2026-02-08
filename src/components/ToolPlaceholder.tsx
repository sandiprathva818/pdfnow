import React from 'react';
import { Construction, ArrowLeft, Clock, Server } from 'lucide-react';
import Link from 'next/link';

interface ToolPlaceholderProps {
  title: string;
  description: string;
}

const ToolPlaceholder: React.FC<ToolPlaceholderProps> = ({ title, description }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50/50">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-2xl p-10 text-center animate-fade-in border border-gray-100 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-yellow-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 bg-primary-blue/10 rounded-full blur-3xl"></div>

        <div className="w-24 h-24 bg-yellow-50 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm border border-yellow-100/50 rotate-3">
          <Construction className="w-12 h-12 text-yellow-600 -rotate-3" />
        </div>
        
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">{title}</h1>
        <p className="text-gray-500 text-lg mb-10 leading-relaxed font-medium">{description}</p>
        
        <div className="space-y-4 mb-10">
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex items-start gap-4 text-left">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <Clock className="w-5 h-5 text-primary-coral" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-sm mb-1">Coming Soon</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                This tool is currently in active development as part of our Phase 3 expansion. 
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex items-start gap-4 text-left">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <Server className="w-5 h-5 text-primary-blue" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-sm mb-1">Future Feature</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                True 1:1 conversion for complex Office formats (Word, Excel) requires specialized server-side processing which is planned for our next major release.
              </p>
            </div>
          </div>
        </div>

        <Link 
          href="/" 
          className="btn btn-primary bg-primary-blue text-white hover:bg-blue-700 w-full py-4 rounded-xl flex items-center justify-center gap-3 font-bold text-lg shadow-lg shadow-primary-blue/20 transition-all hover:scale-[1.02] active:scale-95"
        >
          <ArrowLeft size={20} /> Back to Toolkit
        </Link>
      </div>
    </div>
  );
};

export default ToolPlaceholder;
