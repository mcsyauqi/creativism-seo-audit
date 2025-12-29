'use client';

import { motion } from 'framer-motion';
import { Search, FileSearch, Zap, Brain, CheckCircle } from 'lucide-react';

interface LoadingStep {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const loadingSteps: LoadingStep[] = [
  { id: 'fetch', label: 'Mengambil halaman website...', icon: <Search className="w-5 h-5" /> },
  { id: 'analyze', label: 'Menganalisis konten dan struktur...', icon: <FileSearch className="w-5 h-5" /> },
  { id: 'pagespeed', label: 'Mengukur kecepatan website...', icon: <Zap className="w-5 h-5" /> },
  { id: 'ai', label: 'Membuat rekomendasi AI...', icon: <Brain className="w-5 h-5" /> },
  { id: 'complete', label: 'Menyiapkan laporan...', icon: <CheckCircle className="w-5 h-5" /> },
];

interface LoadingStateProps {
  currentStep: number;
}

export default function LoadingState({ currentStep }: LoadingStateProps) {
  return (
    <div className="card p-8 max-w-md mx-auto">
      <div className="flex justify-center mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-full border-4 border-gray-200 border-t-[#2982BA]"
        />
      </div>

      <h3 className="text-xl font-semibold text-center text-gray-800 mb-6">
        Mengaudit Website Anda
      </h3>

      <div className="space-y-3">
        {loadingSteps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{
              opacity: index <= currentStep ? 1 : 0.4,
              x: 0,
            }}
            transition={{ delay: index * 0.2, duration: 0.3 }}
            className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
              index === currentStep
                ? 'bg-[#2982BA]/10 text-[#2982BA]'
                : index < currentStep
                ? 'bg-green-50 text-green-600'
                : 'text-gray-400'
            }`}
          >
            <div
              className={`flex-shrink-0 ${
                index < currentStep ? 'text-green-500' : ''
              }`}
            >
              {index < currentStep ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                step.icon
              )}
            </div>
            <span className="text-sm font-medium">{step.label}</span>
            {index === currentStep && (
              <motion.div
                className="ml-auto"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="w-2 h-2 rounded-full bg-[#2982BA]" />
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      <p className="text-center text-sm text-gray-500 mt-6">
        Proses ini membutuhkan waktu sekitar 30-60 detik
      </p>
    </div>
  );
}
