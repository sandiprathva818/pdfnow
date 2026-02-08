'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle } from 'lucide-react';

interface ModernModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  type?: 'danger' | 'info' | 'success';
  confirmText?: string;
  cancelText?: string;
  icon?: React.ReactNode;
}

const ModernModal: React.FC<ModernModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'info',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  icon,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_20px_70px_-10px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
            >
              <X size={20} />
            </button>

            <div className="p-10">
              <div className="flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-6 ${
                  type === 'danger' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'
                }`}>
                  {icon || <AlertCircle size={32} />}
                </div>
                
                <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
                  {title}
                </h3>
                <p className="text-gray-500 font-medium leading-relaxed">
                  {message}
                </p>
              </div>

              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-4 bg-gray-50 hover:bg-gray-100 rounded-2xl text-sm font-black uppercase tracking-widest text-gray-500 transition-all border border-gray-100"
                >
                  {cancelText}
                </button>
                {onConfirm && (
                  <button
                    onClick={() => {
                      onConfirm();
                      onClose();
                    }}
                    className={`flex-1 py-4 text-white rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-lg ${
                      type === 'danger' 
                        ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20' 
                        : 'bg-primary-blue hover:bg-blue-700 shadow-blue-500/20'
                    }`}
                  >
                    {confirmText}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ModernModal;
