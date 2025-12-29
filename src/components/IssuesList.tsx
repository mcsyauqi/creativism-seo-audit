'use client';

import { motion } from 'framer-motion';
import { XCircle, AlertTriangle, Info, CheckCircle, Wrench, Timer } from 'lucide-react';
import type { SEOIssue } from '@/types/seo';

interface IssuesListProps {
  issues: SEOIssue[];
}

export default function IssuesList({ issues }: IssuesListProps) {
  const criticalIssues = issues.filter(i => i.severity === 'critical');
  const warningIssues = issues.filter(i => i.severity === 'warning');
  const infoIssues = issues.filter(i => i.severity === 'info');

  const getSeverityIcon = (severity: SEOIssue['severity']) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-[#FFAD00]" />;
      default:
        return <Info className="w-5 h-5 text-[#2982BA]" />;
    }
  };

  const getImpactIcon = (impact: SEOIssue['impact']) => {
    switch (impact) {
      case 'high':
        return <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-full font-medium">High Impact</span>;
      case 'medium':
        return <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">Medium Impact</span>;
      default:
        return <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full font-medium">Low Impact</span>;
    }
  };

  const getEffortIcon = (effort: SEOIssue['effort']) => {
    switch (effort) {
      case 'low':
        return <span className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded-full font-medium flex items-center gap-1"><Timer className="w-3 h-3" /> Easy Fix</span>;
      case 'medium':
        return <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium flex items-center gap-1"><Wrench className="w-3 h-3" /> Moderate</span>;
      default:
        return <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-full font-medium flex items-center gap-1"><Wrench className="w-3 h-3" /> Complex</span>;
    }
  };

  if (issues.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8 text-center"
      >
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-green-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Excellent! Tidak Ada Masalah Ditemukan
        </h3>
        <p className="text-gray-600">
          Website Anda sudah memenuhi semua kriteria SEO yang kami periksa.
        </p>
      </motion.div>
    );
  }

  const renderIssueSection = (
    title: string,
    icon: React.ReactNode,
    issueList: SEOIssue[],
    bgColor: string,
    delay: number
  ) => {
    if (issueList.length === 0) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="mb-6"
      >
        <div className={`flex items-center gap-2 mb-3 px-3 py-2 ${bgColor} rounded-lg`}>
          {icon}
          <h3 className="font-semibold">
            {title} ({issueList.length})
          </h3>
        </div>
        <div className="space-y-3">
          {issueList.map((issue, index) => (
            <motion.div
              key={issue.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + index * 0.05 }}
              className="p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                {getSeverityIcon(issue.severity)}
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 mb-1">{issue.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                  <p className="text-sm text-[#2982BA] mb-3">
                    <strong>Rekomendasi:</strong> {issue.recommendation}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {getImpactIcon(issue.impact)}
                    {getEffortIcon(issue.effort)}
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      {issue.category}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-6">
        Semua Masalah ({issues.length})
      </h2>

      {renderIssueSection(
        'Masalah Kritis',
        <XCircle className="w-5 h-5 text-red-500" />,
        criticalIssues,
        'bg-red-50 text-red-700',
        0.1
      )}

      {renderIssueSection(
        'Warnings',
        <AlertTriangle className="w-5 h-5 text-[#FFAD00]" />,
        warningIssues,
        'bg-yellow-50 text-yellow-700',
        0.2
      )}

      {renderIssueSection(
        'Suggestions',
        <Info className="w-5 h-5 text-[#2982BA]" />,
        infoIssues,
        'bg-blue-50 text-[#2982BA]',
        0.3
      )}
    </div>
  );
}
