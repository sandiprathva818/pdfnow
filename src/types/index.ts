// Tool categories and types for PDFNow

export type ToolCategory = 'organize' | 'optimize' | 'convert' | 'edit' | 'security';

export enum ToolSlug {
  MERGE_PDF = 'merge-pdf',
  SPLIT_PDF = 'split-pdf',
  REMOVE_PAGES = 'remove-pages',
  EXTRACT_PAGES = 'extract-pages',
  ORGANIZE_PDF = 'organize-pdf',
  ROTATE_PDF = 'rotate-pdf',
  COMPRESS_PDF = 'compress-pdf',
  REPAIR_PDF = 'repair-pdf',
  OCR_PDF = 'ocr-pdf',
  JPG_TO_PDF = 'jpg-to-pdf',
  WORD_TO_PDF = 'word-to-pdf',
  POWERPOINT_TO_PDF = 'powerpoint-to-pdf',
  EXCEL_TO_PDF = 'excel-to-pdf',
  HTML_TO_PDF = 'html-to-pdf',
  PDF_TO_JPG = 'pdf-to-jpg',
  PDF_TO_WORD = 'pdf-to-word',
  PDF_TO_POWERPOINT = 'pdf-to-powerpoint',
  PDF_TO_EXCEL = 'pdf-to-excel',
  PDF_TO_PDFA = 'pdf-to-pdfa',
  EDIT_PDF = 'edit-pdf',
  ADD_PAGE_NUMBERS = 'add-page-numbers',
  ADD_WATERMARK = 'add-watermark',
  CROP_PDF = 'crop-pdf',
  UNLOCK_PDF = 'unlock-pdf',
  PROTECT_PDF = 'protect-pdf',
  SIGN_PDF = 'sign-pdf',
  REDACT_PDF = 'redact-pdf',
  COMPARE_PDF = 'compare-pdf',
}

export interface PDFTool {
  id: ToolSlug;
  name: string;
  description: string;
  category: ToolCategory;
  icon: string;
  path: string;
  isNew?: boolean;
  isPopular?: boolean;
}

export interface ToolGroup {
  title: string;
  tools: PDFTool[];
}

export interface FilterTag {
  id: string;
  label: string;
  category?: ToolCategory | 'all' | 'workflows';
}

// PDF file interfaces
export interface PDFFile {
  id: string;
  name: string;
  size: number;
  lastModified: Date;
  file: File;
}

export interface ProcessedPDFFile extends PDFFile {
  processedUrl?: string;
  processingStatus: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
}

// Tool processing interfaces
export interface ProcessingOptions {
  [key: string]: any;
}

export interface ProcessingResult {
  success: boolean;
  files: ProcessedPDFFile[];
  message?: string;
  error?: string;
}

// Navigation interfaces
export interface NavItem {
  id: string;
  label: string;
  path?: string;
  children?: NavItem[];
  icon?: string;
  badge?: string;
}

export interface DropdownMenu {
  id: string;
  title: string;
  items: NavItem[];
}

// User authentication interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  isPremium?: boolean;
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Component props interfaces
export interface ToolCardProps {
  tool: PDFTool;
  onClick?: (tool: PDFTool) => void;
}

export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
  buttonText?: string;
  fileTypeLabel?: string;
}

export interface PDFPreviewProps {
  file: PDFFile | ProcessedPDFFile;
  onRemove?: (fileId: string) => void;
  className?: string;
}

export interface ProgressBarProps {
  progress: number;
  showPercentage?: boolean;
  label?: string;
}

// Error types
export interface ValidationError {
  field: string;
  message: string;
}

export interface PDFError {
  code: string;
  message: string;
  details?: any;
}