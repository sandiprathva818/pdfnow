'use client';

import React from 'react';
import { SSLSecureIcon, PDFStandardIcon, SecurityInfrastructureIcon } from './TrustBadgeIcons';
import { motion } from 'framer-motion';

const TrustBadges: React.FC<{ className?: string }> = ({ className = '' }) => {
  const badges = [
    {
      icon: <SSLSecureIcon className="w-10 h-10" />,
      title: 'SSL Secured',
      subtitle: '256-bit encryption',
    },
    {
      icon: <PDFStandardIcon className="w-10 h-10" />,
      title: 'PDF Standard',
      subtitle: 'Industry-standard PDF formats',
    },
    {
      icon: <SecurityInfrastructureIcon className="w-10 h-10" />,
      title: 'Secure Infrastructure',
      subtitle: 'Privacy focused',
    },
  ];

  return (
    <div className={`flex flex-wrap items-center justify-center gap-8 md:gap-12 py-6 ${className}`}>
      {badges.map((badge, index) => (
        <motion.div
          key={index}
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-3 text-gray-400 hover:text-gray-900 transition-all group cursor-default"
        >
          <div className="filter grayscale group-hover:grayscale-0 transition-all duration-300">
            {badge.icon}
          </div>
          <div className="text-left">
            <h5 className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">
              {badge.title}
            </h5>
            <p className="text-[10px] font-bold text-gray-400 group-hover:text-gray-500 whitespace-nowrap">
              {badge.subtitle}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default TrustBadges;
