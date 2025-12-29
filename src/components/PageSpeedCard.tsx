'use client';

import { motion } from 'framer-motion';
import { Smartphone, Monitor } from 'lucide-react';
import type { PageSpeedResult } from '@/types/seo';

interface PageSpeedCardProps {
  pageSpeed: PageSpeedResult;
}

export default function PageSpeedCard({ pageSpeed }: PageSpeedCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 50) return 'text-[#FFAD00]';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 50) return 'bg-[#FFAD00]';
    return 'bg-red-500';
  };

  const getMetricColor = (score: string) => {
    switch (score) {
      case 'FAST':
      case 'good':
        return 'text-green-500';
      case 'AVERAGE':
      case 'needs-improvement':
        return 'text-[#FFAD00]';
      default:
        return 'text-red-500';
    }
  };

  const formatMetricValue = (value: number, unit: string) => {
    if (unit === 'ms') {
      if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}s`;
      }
      return `${Math.round(value)}ms`;
    }
    return value.toFixed(3);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Mobile Score */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#2982BA]/10 flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-[#2982BA]" />
          </div>
          <h3 className="font-semibold text-gray-800">Mobile Performance</h3>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke={pageSpeed.mobile.score >= 90 ? '#10B981' : pageSpeed.mobile.score >= 50 ? '#FFAD00' : '#EF4444'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={226}
                initial={{ strokeDashoffset: 226 }}
                animate={{ strokeDashoffset: 226 - (pageSpeed.mobile.score / 100) * 226 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-xl font-bold ${getScoreColor(pageSpeed.mobile.score)}`}>
                {pageSpeed.mobile.score}
              </span>
            </div>
          </div>
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium text-white ${getScoreBg(pageSpeed.mobile.score)}`}>
              {pageSpeed.mobile.score >= 90 ? 'Cepat' : pageSpeed.mobile.score >= 50 ? 'Perlu Perbaikan' : 'Lambat'}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">LCP</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.mobile.coreWebVitals.lcp.score)}`}>
              {formatMetricValue(pageSpeed.mobile.coreWebVitals.lcp.value, pageSpeed.mobile.coreWebVitals.lcp.unit)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">FCP</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.mobile.coreWebVitals.fcp.score)}`}>
              {formatMetricValue(pageSpeed.mobile.coreWebVitals.fcp.value, pageSpeed.mobile.coreWebVitals.fcp.unit)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">CLS</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.mobile.coreWebVitals.cls.score)}`}>
              {pageSpeed.mobile.coreWebVitals.cls.value}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">TTFB</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.mobile.coreWebVitals.ttfb.score)}`}>
              {formatMetricValue(pageSpeed.mobile.coreWebVitals.ttfb.value, pageSpeed.mobile.coreWebVitals.ttfb.unit)}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Desktop Score */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="card p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#FFAD00]/10 flex items-center justify-center">
            <Monitor className="w-5 h-5 text-[#FFAD00]" />
          </div>
          <h3 className="font-semibold text-gray-800">Desktop Performance</h3>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke={pageSpeed.desktop.score >= 90 ? '#10B981' : pageSpeed.desktop.score >= 50 ? '#FFAD00' : '#EF4444'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={226}
                initial={{ strokeDashoffset: 226 }}
                animate={{ strokeDashoffset: 226 - (pageSpeed.desktop.score / 100) * 226 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-xl font-bold ${getScoreColor(pageSpeed.desktop.score)}`}>
                {pageSpeed.desktop.score}
              </span>
            </div>
          </div>
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium text-white ${getScoreBg(pageSpeed.desktop.score)}`}>
              {pageSpeed.desktop.score >= 90 ? 'Cepat' : pageSpeed.desktop.score >= 50 ? 'Perlu Perbaikan' : 'Lambat'}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">LCP</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.desktop.coreWebVitals.lcp.score)}`}>
              {formatMetricValue(pageSpeed.desktop.coreWebVitals.lcp.value, pageSpeed.desktop.coreWebVitals.lcp.unit)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">FCP</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.desktop.coreWebVitals.fcp.score)}`}>
              {formatMetricValue(pageSpeed.desktop.coreWebVitals.fcp.value, pageSpeed.desktop.coreWebVitals.fcp.unit)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">CLS</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.desktop.coreWebVitals.cls.score)}`}>
              {pageSpeed.desktop.coreWebVitals.cls.value}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">TTFB</span>
            <span className={`text-sm font-medium ${getMetricColor(pageSpeed.desktop.coreWebVitals.ttfb.score)}`}>
              {formatMetricValue(pageSpeed.desktop.coreWebVitals.ttfb.value, pageSpeed.desktop.coreWebVitals.ttfb.unit)}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
