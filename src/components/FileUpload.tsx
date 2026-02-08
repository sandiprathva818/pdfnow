'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, File as FileIcon, Check, AlertCircle, Plus } from 'lucide-react';
import { FileUploadProps } from '@/types';

const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'application/pdf',
  multiple = false,
  maxSize = 10 * 1024 * 1024, // 10MB
  onFilesSelected,
  disabled = false,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[], fileRejections: any[]) => {
    setError(null);
    setIsDragOver(false);

    // Handle file rejections
    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      const { errors } = rejection;
      
      if (errors.some((e: any) => e.code === 'file-too-large')) {
        setError(`File is too large. Maximum size is ${maxSize / 1024 / 1024}MB.`);
      } else if (errors.some((e: any) => e.code === 'file-invalid-type')) {
        setError('Invalid file type. Please upload PDF files only.');
      } else {
        setError('File upload failed. Please try again.');
      }
      return;
    }

    // Filter out files that are too large
    const validFiles = acceptedFiles.filter(file => file.size <= maxSize);
    
    if (validFiles.length < acceptedFiles.length) {
      setError(`Some files are too large. Maximum size is ${maxSize / 1024 / 1024}MB.`);
    }

    // Apply multiple file limit
    const finalFiles = multiple ? validFiles : validFiles.slice(0, 1);
    
    if (finalFiles.length > 0) {
      onFilesSelected(finalFiles);
    }
  }, [maxSize, multiple, onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept ? { [accept]: [] } : undefined,
    maxSize,
    multiple,
    disabled,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative overflow-hidden
          group cursor-pointer
          border-3 border-dashed rounded-[2rem]
          p-12 md:p-20
          transition-all duration-500
          ${isDragActive || isDragOver 
            ? 'border-blue-500 bg-blue-50/30 shadow-[0_20px_40px_-15px_rgba(37,99,235,0.1)]' 
            : 'border-gray-100 bg-gray-50/50 hover:bg-white hover:border-blue-300 hover:shadow-2xl hover:shadow-black/5'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${error ? 'border-red-500 bg-red-50' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {/* Animated Background Pulse on Drag */}
        {isDragActive && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 0.1 }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-blue-500 rounded-full blur-3xl"
          />
        )}

        <div className="relative z-10 flex flex-col items-center justify-center space-y-8 text-center">
          <div className={`
            w-24 h-24 rounded-3xl flex items-center justify-center
            transition-all duration-500 shadow-sm
            ${isDragActive || isDragOver ? 'bg-blue-600 text-white scale-110' : 'bg-white text-gray-400 group-hover:text-blue-500 group-hover:shadow-lg group-hover:-translate-y-2'}
            ${error ? 'bg-red-100 text-red-500' : ''}
          `}>
            {error ? (
              <AlertCircle className="w-10 h-10" />
            ) : isDragActive || isDragOver ? (
              <Check className="w-10 h-10" />
            ) : (
              <Upload className="w-10 h-10" />
            )}
          </div>
          
          <div className="space-y-3">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
              {isDragActive
                ? 'Drop them now!'
                : 'Choose your files'
              }
            </h2>
            
            <p className="text-gray-500 font-medium text-lg">
              {isDragActive
                ? 'Everything looks good'
                : 'Drag and drop or select manually'
              }
            </p>
          </div>
          
          {!isDragActive && !disabled && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              className="btn btn-primary px-10 py-4 text-lg bg-blue-600 hover:bg-blue-700 shadow-blue-500/20"
              onClick={(e) => {
                e.stopPropagation();
                const input = document.querySelector('input[type="file"]') as HTMLInputElement;
                input?.click();
              }}
            >
              <Plus className="w-5 h-5" />
              Select PDF
            </motion.button>
          )}
        </div>
      </div>
      
      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm font-bold text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto w-8 h-8 flex items-center justify-center rounded-xl hover:bg-red-100 text-red-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* File Type Info */}
      {!error && !isDragActive && (
        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="mt-8 flex items-center justify-center space-x-3"
        >
          <div className="flex -space-x-1.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-6 h-6 rounded-md bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                <FileIcon size={12} className="text-gray-400" />
              </div>
            ))}
          </div>
          <span className="text-xs font-black uppercase tracking-widest text-gray-400">
            PDF Support up to {maxSize / 1024 / 1024}MB
          </span>
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;