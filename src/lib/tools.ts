import { PDFTool, ToolCategory, FilterTag, ToolSlug } from '@/types';

export const TOOLS: PDFTool[] = [
  // Organize PDF tools
  {
    id: ToolSlug.MERGE_PDF,
    name: 'Merge PDF',
    description: 'Effortlessly combine multiple PDF documents into a single, perfectly ordered file in seconds.',
    category: 'organize',
    icon: 'merge',
    path: '/merge-pdf',
  },
  {
    id: ToolSlug.SPLIT_PDF,
    name: 'Split PDF',
    description: 'Precision splitting for your documents. Extract specific ranges or individual pages with total ease.',
    category: 'organize',
    icon: 'split',
    path: '/split-pdf',
  },
  {
    id: ToolSlug.REMOVE_PAGES,
    name: 'Remove pages',
    description: 'Clean up your documents instantly by stripping away unwanted pages and cluttered content.',
    category: 'organize',
    icon: 'remove',
    path: '/remove-pages',
  },
  {
    id: ToolSlug.EXTRACT_PAGES,
    name: 'Extract pages',
    description: 'Intelligently pull specific pages from any PDF and generate a fresh, targeted document.',
    category: 'organize',
    icon: 'extract',
    path: '/extract-pages',
  },
  {
    id: ToolSlug.ORGANIZE_PDF,
    name: 'Organize PDF',
    description: 'Master your document structure. Rearrange, rotate, and manage pages with a simple drag-and-drop.',
    category: 'organize',
    icon: 'organize',
    path: '/organize-pdf',
  },
  {
    id: ToolSlug.ROTATE_PDF,
    name: 'Rotate PDF',
    description: 'Fix orientation issues in a flash. Rotate individual pages or entire documents to perfection.',
    category: 'organize',
    icon: 'rotate',
    path: '/rotate-pdf',
  },

  // Optimize PDF tools
  {
    id: ToolSlug.COMPRESS_PDF,
    name: 'Compress PDF',
    description: 'Shrink your file size without compromising professional quality. Perfect for sharing and storage.',
    category: 'optimize',
    icon: 'compress',
    path: '/compress-pdf',
  },
  {
    id: ToolSlug.REPAIR_PDF,
    name: 'Repair PDF',
    description: 'Rescue damaged or corrupted files. Our advanced recovery engine brings your data back to life.',
    category: 'optimize',
    icon: 'repair',
    path: '/repair-pdf',
  },
  {
    id: ToolSlug.OCR_PDF,
    name: 'OCR PDF',
    description: 'Transform static scans into dynamic, searchable, and fully editable text with high-precision AI.',
    category: 'optimize',
    icon: 'ocr',
    path: '/ocr-pdf',
  },

  // Convert to PDF tools
  {
    id: ToolSlug.JPG_TO_PDF,
    name: 'JPG to PDF',
    description: 'Modern image-to-document conversion. Turn your photos and graphics into professional PDFs instantly.',
    category: 'convert',
    icon: 'jpg-pdf',
    path: '/jpg-to-pdf',
  },
  {
    id: ToolSlug.WORD_TO_PDF,
    name: 'Word to PDF',
    description: 'Seamlessly transition from Word to PDF. Preserve your layout, fonts, and styling with 100% accuracy.',
    category: 'convert',
    icon: 'word-pdf',
    path: '/word-to-pdf',
  },
  {
    id: ToolSlug.POWERPOINT_TO_PDF,
    name: 'PowerPoint to PDF',
    description: 'Lock in your presentation design. Convert PPT slides to professional, cross-platform PDF views.',
    category: 'convert',
    icon: 'powerpoint-pdf',
    path: '/powerpoint-to-pdf',
  },
  {
    id: ToolSlug.EXCEL_TO_PDF,
    name: 'Excel to PDF',
    description: 'Beautifully formatted spreadsheets in PDF. Convert complex data tables into readable documents.',
    category: 'convert',
    icon: 'excel-pdf',
    path: '/excel-to-pdf',
  },
  {
    id: ToolSlug.HTML_TO_PDF,
    name: 'HTML to PDF',
    description: 'Capture any web page as a high-fidelity PDF. Ideal for archiving articles, receipts, and reports.',
    category: 'convert',
    icon: 'html-pdf',
    path: '/html-to-pdf',
  },

  // Convert from PDF tools
  {
    id: ToolSlug.PDF_TO_JPG,
    name: 'PDF to JPG',
    description: 'High-quality image extraction. Transform PDF pages into vibrant, ready-to-use JPG graphics.',
    category: 'convert',
    icon: 'pdf-jpg',
    path: '/pdf-to-jpg',
  },
  {
    id: ToolSlug.PDF_TO_WORD,
    name: 'PDF to Word',
    description: 'Unlock your PDF content. Convert documents back to editable Word files with intelligent formatting.',
    category: 'convert',
    icon: 'pdf-word',
    path: '/pdf-to-word',
  },
  {
    id: ToolSlug.PDF_TO_POWERPOINT,
    name: 'PDF to PowerPoint',
    description: 'Rebuild your slide decks. Turn static PDFs into flexible, editable PowerPoint presentations.',
    category: 'convert',
    icon: 'pdf-powerpoint',
    path: '/pdf-to-powerpoint',
  },
  {
    id: ToolSlug.PDF_TO_EXCEL,
    name: 'PDF to Excel',
    description: 'Advanced data extraction. Migrate PDF tables directly into structured Excel formats automatically.',
    category: 'convert',
    icon: 'pdf-excel',
    path: '/pdf-to-excel',
  },
  {
    id: ToolSlug.PDF_TO_PDFA,
    name: 'PDF to PDF/A',
    description: 'Future-proof your documents. Convert to standardized PDF/A for secure, long-term digital archiving.',
    category: 'convert',
    icon: 'pdf-a',
    path: '/pdf-to-pdfa',
  },

  // Edit PDF tools
  {
    id: ToolSlug.EDIT_PDF,
    name: 'Edit PDF',
    description: 'Full creative control. Add text, images, and annotations to your PDF with our intuitive editor.',
    category: 'edit',
    icon: 'edit',
    path: '/edit-pdf',
    isNew: true,
  },
  {
    id: ToolSlug.ADD_PAGE_NUMBERS,
    name: 'Add page numbers',
    description: 'Professional document indexing. Add customizable page numbers and styling with one click.',
    category: 'edit',
    icon: 'page-numbers',
    path: '/add-page-numbers',
  },
  {
    id: ToolSlug.ADD_WATERMARK,
    name: 'Add watermark',
    description: 'Protect your intellectual property. Add secure, custom watermarks to any PDF document.',
    category: 'edit',
    icon: 'watermark',
    path: '/add-watermark',
  },
  {
    id: ToolSlug.CROP_PDF,
    name: 'Crop PDF',
    description: 'Precision margin control. Trim unwanted edges and focus on the content that truly matters.',
    category: 'edit',
    icon: 'crop',
    path: '/crop-pdf',
  },

  // PDF Security tools
  {
    id: ToolSlug.UNLOCK_PDF,
    name: 'Unlock PDF',
    description: 'Regain access to your documents. Safely remove passwords and restrictions from secured PDFs.',
    category: 'security',
    icon: 'unlock',
    path: '/unlock-pdf',
  },
  {
    id: ToolSlug.PROTECT_PDF,
    name: 'Protect PDF',
    description: 'Fortify your data. Add military-grade password protection and encryption to sensitive files.',
    category: 'security',
    icon: 'protect',
    path: '/protect-pdf',
  },
  {
    id: ToolSlug.SIGN_PDF,
    name: 'Sign PDF',
    description: 'Modern digital identity. Sign documents electronically with legally-compliant, high-security signatures.',
    category: 'security',
    icon: 'sign',
    path: '/sign-pdf',
  },
  {
    id: ToolSlug.REDACT_PDF,
    name: 'Redact PDF',
    description: 'Absolute privacy control. Permanently black out sensitive data and private information with confidence.',
    category: 'security',
    icon: 'redact',
    path: '/redact-pdf',
  },
  {
    id: ToolSlug.COMPARE_PDF,
    name: 'Compare PDF',
    description: 'Spot the difference instantly. Side-by-side comparison to find every change between documents.',
    category: 'security',
    icon: 'compare',
    path: '/compare-pdf',
  },
];

export const FILTER_TAGS: FilterTag[] = [
  { id: 'all', label: 'All', category: 'all' },
  { id: 'workflows', label: 'Workflows', category: 'workflows' },
  { id: 'organize', label: 'Organize PDF', category: 'organize' },
  { id: 'optimize', label: 'Optimize PDF', category: 'optimize' },
  { id: 'convert', label: 'Convert PDF', category: 'convert' },
  { id: 'edit', label: 'Edit PDF', category: 'edit' },
  { id: 'security', label: 'PDF Security', category: 'security' },
];

// Helper functions
export const getToolsByCategory = (category: ToolCategory): PDFTool[] => {
  return TOOLS.filter(tool => tool.category === category);
};

export const getToolById = (id: string): PDFTool | undefined => {
  return TOOLS.find(tool => tool.id === id);
};

export const getPopularTools = (): PDFTool[] => {
  return TOOLS.filter(tool => tool.isPopular);
};

export const getNewTools = (): PDFTool[] => {
  return TOOLS.filter(tool => tool.isNew);
};

export const searchTools = (query: string): PDFTool[] => {
  const lowercaseQuery = query.toLowerCase();
  return TOOLS.filter(tool =>
    tool.name.toLowerCase().includes(lowercaseQuery) ||
    tool.description.toLowerCase().includes(lowercaseQuery)
  );
};