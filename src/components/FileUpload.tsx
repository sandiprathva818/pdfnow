'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File as FileIcon, Check, AlertCircle, Plus } from 'lucide-react';
import { FileUploadProps } from '@/types';

const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'application/pdf',
  multiple = false,
  maxSize = 10 * 1024 * 1024, // 10MB
  onFilesSelected,
  disabled = false,
  buttonText = 'Select PDF',
  fileTypeLabel = 'PDF',
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: any[]) => {
      setError(null);
      setIsDragOver(false);

      if (fileRejections.length > 0) {
        const rejection = fileRejections[0];
        const { errors } = rejection;

        if (errors.some((e: any) => e.code === 'file-too-large')) {
          setError(`File is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB.`);
        } else if (errors.some((e: any) => e.code === 'file-invalid-type')) {
          setError('Invalid file type. Please upload the correct file format.');
        } else {
          setError('File upload failed. Please try again.');
        }
        return;
      }

      const validFiles = acceptedFiles.filter((file) => file.size <= maxSize);

      if (validFiles.length < acceptedFiles.length) {
        setError(`Some files are too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB.`);
      }

      const finalFiles = multiple ? validFiles : validFiles.slice(0, 1);

      if (finalFiles.length > 0) {
        onFilesSelected(finalFiles);
      }
    },
    [maxSize, multiple, onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: accept ? { [accept]: [] } : undefined,
    maxSize,
    multiple,
    disabled,
    noClick: false,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative overflow-hidden group cursor-pointer
          border-2 border-dashed rounded-xl
          p-6 sm:p-8 md:p-10
          transition-all duration-150
          ${
            isDragActive || isDragOver
              ? 'border-blue-500 bg-blue-50/40'
              : 'border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${error ? 'border-red-400 bg-red-50/40' : ''}
        `}
      >
        <input {...getInputProps()} />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-4 text-center">
          <div
            className={`
              w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center border
              transition-all duration-150
              ${
                isDragActive || isDragOver
                  ? 'bg-blue-600 text-white border-blue-600 scale-105'
                  : 'bg-white text-slate-400 border-slate-200/80 group-hover:text-blue-600 group-hover:border-blue-200'
              }
              ${error ? 'bg-red-50 text-red-500 border-red-200' : ''}
            `}
          >
            {error ? (
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : isDragActive || isDragOver ? (
              <Check className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              {isDragActive ? 'Drop files here' : 'Choose your files'}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              {isDragActive ? 'Release to upload' : 'Drag and drop here, or browse from your device'}
            </p>
          </div>

          {!isDragActive && !disabled && (
            <button
              type="button"
              className="btn btn-primary px-5 py-2.5 text-sm bg-slate-900 hover:bg-slate-800"
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
            >
              <Plus className="w-4 h-4" />
              {buttonText}
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <p className="text-xs sm:text-sm font-medium text-red-700 flex-1">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-1 rounded-lg hover:bg-red-100 text-red-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* File Type Info */}
      {!error && !isDragActive && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <FileIcon size={13} className="text-slate-400" />
          <span className="text-[11px] font-medium text-slate-400">
            {fileTypeLabel} supported · Max {Math.round(maxSize / 1024 / 1024)}MB
          </span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
