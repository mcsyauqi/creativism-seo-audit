'use client';

import { motion } from 'framer-motion';
import { Brain, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { AIRecommendation } from '@/types/seo';

interface AIRecommendationsProps {
  recommendations: AIRecommendation[];
}

export default function AIRecommendations({ recommendations }: AIRecommendationsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="card p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2982BA] to-[#FFAD00] flex items-center justify-center">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Rekomendasi AI</h2>
          <p className="text-sm text-gray-500">Powered by Claude AI</p>
        </div>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + index * 0.1 }}
            className="p-4 bg-gray-50 rounded-xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#2982BA] text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">
                {rec.priority}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-2">{rec.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                <div className="space-y-2">
                  {rec.steps.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-[#2982BA] flex-shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-6 p-4 bg-gradient-to-r from-[#2982BA] to-[#1e6591] rounded-xl"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="font-semibold text-white mb-1">
              Butuh Bantuan Memperbaiki SEO?
            </h3>
            <p className="text-sm text-white/80">
              Tim expert kami siap membantu mengoptimalkan website Anda
            </p>
          </div>
          <a
            href="https://creativism.id/jasa-seo/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFAD00] hover:bg-[#e09a00] text-white font-semibold rounded-xl transition-all hover:translate-x-1"
          >
            Konsultasi Gratis
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
