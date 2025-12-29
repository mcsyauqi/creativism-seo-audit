'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  Search,
  Mail,
  User,
  Globe,
  AlertCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import Footer from '@/components/Footer';
import LoadingState from '@/components/LoadingState';
import ScoreCircle from '@/components/ScoreCircle';
import CategoryCard from '@/components/CategoryCard';
import PageSpeedCard from '@/components/PageSpeedCard';
import AIRecommendations from '@/components/AIRecommendations';
import IssuesList from '@/components/IssuesList';
import type { SEOAuditResult } from '@/types/seo';

export default function Home() {
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SEOAuditResult | null>(null);

  const isValidUrl = (urlString: string): boolean => {
    try {
      let testUrl = urlString.trim();
      if (!testUrl.startsWith('http://') && !testUrl.startsWith('https://')) {
        testUrl = 'https://' + testUrl;
      }
      new URL(testUrl);
      return true;
    } catch {
      return false;
    }
  };

  const isValidEmail = (emailString: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailString);
  };

  // Simulate loading steps
  useEffect(() => {
    if (isLoading) {
      const steps = [0, 1, 2, 3, 4];
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        if (currentStep < steps.length) {
          setLoadingStep(currentStep);
        }
      }, 8000); // Each step takes about 8 seconds

      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate inputs
    if (!url.trim()) {
      setError('Masukkan URL website yang ingin diaudit');
      return;
    }

    if (!isValidUrl(url)) {
      setError('Format URL tidak valid. Contoh: www.example.com');
      return;
    }

    if (!email.trim()) {
      setError('Masukkan alamat email Anda');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Format email tidak valid');
      return;
    }

    setIsLoading(true);
    setLoadingStep(0);
    setResult(null);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, email, name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat mengaudit website');
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setUrl('');
    setEmail('');
    setName('');
    setError('');
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="py-6 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-4">
          <Image
            src="https://creativism.id/wp-content/smush-webp/2020/04/Icon-Logotype-Creativism-1-scaled.png.webp"
            alt="Creativism Logo"
            width={50}
            height={50}
            className="rounded-xl"
            unoptimized
          />
          <div>
            <h1 className="text-xl font-bold text-gray-800">Free SEO Audit Tool</h1>
            <p className="text-sm text-gray-500">by Creativism</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 pb-8">
        <AnimatePresence mode="wait">
          {!result && !isLoading && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-8"
            >
              {/* Hero Section */}
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                  Audit SEO Website Anda{' '}
                  <span className="gradient-text">Gratis</span>
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Analisis lengkap performa SEO website Anda dengan rekomendasi AI
                  untuk meningkatkan ranking di Google.
                </p>
              </div>

              {/* Form Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="card p-8 max-w-lg mx-auto"
              >
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* URL Input */}
                  <div>
                    <label
                      htmlFor="url"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      URL Website <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        id="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="www.example.com"
                        className="input-field pl-12"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="input-field pl-12"
                      />
                    </div>
                  </div>

                  {/* Name Input */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Nama (opsional)
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Anda"
                        className="input-field pl-12"
                      />
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl"
                    >
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm">{error}</span>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
                  >
                    <Search className="w-5 h-5" />
                    Audit SEO Sekarang
                  </button>
                </form>
              </motion.div>

              {/* Features List */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-12 grid md:grid-cols-3 gap-6 text-center"
              >
                <div className="p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#2982BA]/10 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-[#2982BA]" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">30+ SEO Checks</h3>
                  <p className="text-sm text-gray-500">
                    Analisis meta tags, headings, images, links, dan lainnya
                  </p>
                </div>
                <div className="p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#FFAD00]/10 flex items-center justify-center">
                    <Search className="w-6 h-6 text-[#FFAD00]" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">PageSpeed Insights</h3>
                  <p className="text-sm text-gray-500">
                    Core Web Vitals untuk mobile dan desktop
                  </p>
                </div>
                <div className="p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-green-500" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">AI Recommendations</h3>
                  <p className="text-sm text-gray-500">
                    Rekomendasi prioritas dari AI untuk perbaikan
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}

          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16"
            >
              <LoadingState currentStep={loadingStep} />
            </motion.div>
          )}

          {result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-8 space-y-8"
            >
              {/* Results Header */}
              <div className="text-center">
                <motion.h2
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl md:text-3xl font-bold text-gray-800 mb-2"
                >
                  Hasil Audit SEO
                </motion.h2>
                <motion.a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-1 text-[#2982BA] hover:text-[#1e6591] transition-colors"
                >
                  {result.url}
                  <ExternalLink className="w-4 h-4" />
                </motion.a>
              </div>

              {/* Score Overview */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="card p-8"
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex flex-col items-center">
                    <ScoreCircle score={result.overallScore} grade={result.grade} />
                    <p className="text-sm text-gray-500 mt-4">Skor SEO Keseluruhan</p>
                  </div>

                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-red-500">
                        {result.criticalIssuesCount}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                        <XCircle className="w-4 h-4" /> Kritis
                      </div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-[#FFAD00]">
                        {result.warningIssuesCount}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                        <AlertTriangle className="w-4 h-4" /> Warnings
                      </div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-green-500">
                        {result.passedChecks}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Passed
                      </div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-gray-600">
                        {result.totalChecks}
                      </div>
                      <div className="text-sm text-gray-500">Total Checks</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* PageSpeed Results */}
              {result.pageSpeed && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-4">
                    Performance & Core Web Vitals
                  </h2>
                  <PageSpeedCard pageSpeed={result.pageSpeed} />
                </div>
              )}

              {/* AI Recommendations */}
              {result.aiRecommendations && result.aiRecommendations.length > 0 && (
                <AIRecommendations recommendations={result.aiRecommendations} />
              )}

              {/* Category Breakdown */}
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Detail Kategori
                </h2>
                <div className="space-y-3">
                  {result.categories.map((category) => (
                    <CategoryCard key={category.name} category={category} />
                  ))}
                </div>
              </div>

              {/* All Issues */}
              <IssuesList issues={result.issues} />

              {/* Audit Again Button */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-center"
              >
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Audit Website Lain
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </main>
  );
}
