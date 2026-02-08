'use client';

import React, { useState, useMemo } from 'react';
import { FilterTag, ToolCategory } from '@/types';
import { TOOLS, FILTER_TAGS } from '@/lib/tools';
import ToolCard from './ToolCard';
import { motion, AnimatePresence } from 'framer-motion';

const ToolsGrid: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filteredTools = useMemo(() => {
    if (activeFilter === 'all') {
      return TOOLS;
    }
    
    if (activeFilter === 'workflows') {
      // Return popular or commonly used tools
      return TOOLS.filter(tool => 
        tool.id === 'merge-pdf' || 
        tool.id === 'split-pdf' || 
        tool.id === 'compress-pdf' ||
        tool.id === 'pdf-to-word' ||
        tool.id === 'word-to-pdf'
      );
    }

    return TOOLS.filter(tool => tool.category === activeFilter);
  }, [activeFilter]);

  return (
    <section id="tools" className="tools">
      {/* Filter Tags */}
      <motion.div 
        layout
        className="tools__filter"
      >
        {FILTER_TAGS.map((tag) => (
          <motion.button
            key={tag.id}
            onClick={() => setActiveFilter(tag.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`tag ${activeFilter === tag.id ? 'active' : ''}`}
            aria-pressed={activeFilter === tag.id}
          >
            {tag.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Tools Grid */}
      <div className="tools__container">
        {filteredTools.map((tool, index) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            className="animate-fade-in"
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredTools.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-4">No tools found</div>
          <p className="text-text-secondary">
            Try selecting a different category or check back later.
          </p>
        </div>
      )}
    </section>
  );
};

export default ToolsGrid;