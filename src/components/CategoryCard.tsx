'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import type { CategoryScore, SEOIssue } from '@/types/seo';

interface CategoryCardProps {
  category: CategoryScore;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getScoreColor = () => {
    if (category.percentage >= 90) return 'bg-green-500';
    if (category.percentage >= 75) return 'bg-[#2982BA]';
    if (category.percentage >= 60) return 'bg-[#FFAD00]';
    if (category.percentage >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getSeverityIcon = (severity: SEOIssue['severity']) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#FFAD00]" />;
      default:
        return <Info className="w-4 h-4 text-[#2982BA]" />;
    }
  };

  const getSeverityBadge = (severity: SEOIssue['severity']) => {
    switch (severity) {
      case 'critical':
        return 'badge-danger';
      case 'warning':
        return 'badge-warning';
      default:
        return 'badge-info';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card overflow-hidden"
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
            <span className="text-lg font-bold text-gray-700">
              {category.percentage}%
            </span>
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-800">{category.name}</h3>
            <p className="text-sm text-gray-500">
              {category.score}/{category.maxScore} poin
              {category.issues.length > 0 && (
                <span className="ml-2 text-red-500">
                  • {category.issues.length} masalah
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${getScoreColor()}`}
              initial={{ width: 0 }}
              animate={{ width: `${category.percentage}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100"
          >
            <div className="p-4 space-y-3">
              {category.issues.length === 0 ? (
                <div className="flex items-center gap-2 text-green-600 py-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>Semua check passed!</span>
                </div>
              ) : (
                category.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 bg-gray-50 rounded-xl space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      {getSeverityIcon(issue.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium text-gray-800">
                            {issue.title}
                          </h4>
                          <span className={`badge ${getSeverityBadge(issue.severity)}`}>
                            {issue.severity === 'critical'
                              ? 'Kritis'
                              : issue.severity === 'warning'
                              ? 'Warning'
                              : 'Info'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {issue.description}
                        </p>
                        <p className="text-sm text-[#2982BA] mt-2">
                          <strong>Rekomendasi:</strong> {issue.recommendation}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <span
                            className={`badge ${
                              issue.impact === 'high'
                                ? 'badge-danger'
                                : issue.impact === 'medium'
                                ? 'badge-warning'
                                : 'badge-info'
                            }`}
                          >
                            Impact: {issue.impact}
                          </span>
                          <span
                            className={`badge ${
                              issue.effort === 'low'
                                ? 'badge-success'
                                : issue.effort === 'medium'
                                ? 'badge-warning'
                                : 'badge-danger'
                            }`}
                          >
                            Effort: {issue.effort}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
