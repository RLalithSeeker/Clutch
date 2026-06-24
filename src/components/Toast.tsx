import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 bg-slate-800/95 backdrop-blur-md text-white text-[13px] font-medium rounded-full shadow-xl shadow-slate-900/20 flex items-center gap-3 border border-slate-700/50"
        >
          <Info className="w-4 h-4 text-blue-400 shrink-0" />
          <span className="truncate max-w-[80vw]">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
