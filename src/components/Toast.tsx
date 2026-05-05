'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'error' | 'success';
  isVisible: boolean;
  onClose: () => void;
}

export default function Toast({ message, type = 'error', isVisible, onClose }: ToastProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-24 left-4 right-4 z-50 flex items-center justify-center"
        >
          <div className={`
            relative overflow-hidden glass-panel p-4 rounded-xl flex items-start gap-3 w-full max-w-sm border backdrop-blur-xl
            ${type === 'error' 
              ? 'border-red-500/30 bg-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.2)]' 
              : 'border-[#cccc00]/50 bg-black/60 shadow-[0_0_40px_rgba(204,204,0,0.3)]'}
          `}>
            {/* Background glow decoration */}
            {type === 'success' && (
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#cccc00]/20 rounded-full blur-[40px] pointer-events-none" />
            )}

            {type === 'error' ? (
              <AlertCircle className="text-red-400 shrink-0 mt-0.5 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" size={24} />
            ) : (
              <CheckCircle2 className="text-[#cccc00] shrink-0 mt-0.5 drop-shadow-[0_0_12px_rgba(204,204,0,0.8)]" size={24} />
            )}
            
            <div className="flex-1 relative z-10">
              <h4 
                className={`text-lg font-black tracking-widest uppercase ${type === 'error' ? 'text-red-400' : 'text-[#cccc00]'}`}
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                {type === 'error' ? 'ERRO NA OPERAÇÃO' : 'OPERAÇÃO CONCLUÍDA'}
              </h4>
              <p className="text-sm text-[#F0F0F6] font-medium mt-1 leading-relaxed">
                {message}
              </p>
            </div>

            <button 
              onClick={onClose}
              className="p-1 rounded-md hover:bg-white/10 transition-colors text-[#606070] hover:text-[#F0F0F6] relative z-10"
            >
              <X size={18} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
