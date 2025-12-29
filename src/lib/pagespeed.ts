import type { PageSpeedResult, CoreWebVitals } from '@/types/seo';

interface PageSpeedAPIResponse {
  lighthouseResult?: {
    categories?: {
      performance?: {
        score?: number;
      };
    };
    audits?: {
      'largest-contentful-paint'?: {
        numericValue?: number;
        displayValue?: string;
      };
      'first-contentful-paint'?: {
        numericValue?: number;
        displayValue?: string;
      };
      'cumulative-layout-shift'?: {
        numericValue?: number;
        displayValue?: string;
      };
      'server-response-time'?: {
        numericValue?: number;
        displayValue?: string;
      };
      'total-blocking-time'?: {
        numericValue?: number;
        displayValue?: string;
      };
    };
  };
  loadingExperience?: {
    metrics?: {
      LARGEST_CONTENTFUL_PAINT_MS?: {
        percentile?: number;
        category?: string;
      };
      FIRST_INPUT_DELAY_MS?: {
        percentile?: number;
        category?: string;
      };
      CUMULATIVE_LAYOUT_SHIFT_SCORE?: {
        percentile?: number;
        category?: string;
      };
      FIRST_CONTENTFUL_PAINT_MS?: {
        percentile?: number;
        category?: string;
      };
      EXPERIMENTAL_TIME_TO_FIRST_BYTE?: {
        percentile?: number;
        category?: string;
      };
    };
  };
}

function getScoreCategory(metric: string, value: number): string {
  switch (metric) {
    case 'lcp':
      if (value <= 2500) return 'good';
      if (value <= 4000) return 'needs-improvement';
      return 'poor';
    case 'fid':
      if (value <= 100) return 'good';
      if (value <= 300) return 'needs-improvement';
      return 'poor';
    case 'cls':
      if (value <= 0.1) return 'good';
      if (value <= 0.25) return 'needs-improvement';
      return 'poor';
    case 'fcp':
      if (value <= 1800) return 'good';
      if (value <= 3000) return 'needs-improvement';
      return 'poor';
    case 'ttfb':
      if (value <= 800) return 'good';
      if (value <= 1800) return 'needs-improvement';
      return 'poor';
    default:
      return 'unknown';
  }
}

async function fetchPageSpeedData(url: string, strategy: 'mobile' | 'desktop'): Promise<{
  score: number;
  coreWebVitals: CoreWebVitals;
}> {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY;
  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strategy}&key=${apiKey}`;

  const response = await fetch(apiUrl, {
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`PageSpeed API error: ${response.status}`);
  }

  const data: PageSpeedAPIResponse = await response.json();

  const performanceScore = Math.round((data.lighthouseResult?.categories?.performance?.score || 0) * 100);

  // Get Core Web Vitals from loadingExperience (field data) or lighthouse (lab data)
  const fieldMetrics = data.loadingExperience?.metrics;
  const labAudits = data.lighthouseResult?.audits;

  // LCP
  const lcpValue = fieldMetrics?.LARGEST_CONTENTFUL_PAINT_MS?.percentile ||
                   labAudits?.['largest-contentful-paint']?.numericValue || 0;
  const lcpScore = fieldMetrics?.LARGEST_CONTENTFUL_PAINT_MS?.category ||
                   getScoreCategory('lcp', lcpValue);

  // FCP
  const fcpValue = fieldMetrics?.FIRST_CONTENTFUL_PAINT_MS?.percentile ||
                   labAudits?.['first-contentful-paint']?.numericValue || 0;
  const fcpScore = fieldMetrics?.FIRST_CONTENTFUL_PAINT_MS?.category ||
                   getScoreCategory('fcp', fcpValue);

  // CLS
  const clsValue = fieldMetrics?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile ||
                   (labAudits?.['cumulative-layout-shift']?.numericValue ?? 0);
  const clsScore = fieldMetrics?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.category ||
                   getScoreCategory('cls', clsValue);

  // TTFB
  const ttfbValue = fieldMetrics?.EXPERIMENTAL_TIME_TO_FIRST_BYTE?.percentile ||
                    labAudits?.['server-response-time']?.numericValue || 0;
  const ttfbScore = fieldMetrics?.EXPERIMENTAL_TIME_TO_FIRST_BYTE?.category ||
                    getScoreCategory('ttfb', ttfbValue);

  const coreWebVitals: CoreWebVitals = {
    lcp: {
      value: Math.round(lcpValue),
      unit: 'ms',
      score: lcpScore,
    },
    cls: {
      value: Math.round(clsValue * 1000) / 1000,
      unit: '',
      score: clsScore,
    },
    fcp: {
      value: Math.round(fcpValue),
      unit: 'ms',
      score: fcpScore,
    },
    ttfb: {
      value: Math.round(ttfbValue),
      unit: 'ms',
      score: ttfbScore,
    },
  };

  // FID (if available)
  if (fieldMetrics?.FIRST_INPUT_DELAY_MS) {
    coreWebVitals.fid = {
      value: fieldMetrics.FIRST_INPUT_DELAY_MS.percentile || 0,
      unit: 'ms',
      score: fieldMetrics.FIRST_INPUT_DELAY_MS.category || 'unknown',
    };
  }

  return {
    score: performanceScore,
    coreWebVitals,
  };
}

export async function fetchPageSpeed(url: string): Promise<PageSpeedResult> {
  try {
    const [mobile, desktop] = await Promise.all([
      fetchPageSpeedData(url, 'mobile'),
      fetchPageSpeedData(url, 'desktop'),
    ]);

    return { mobile, desktop };
  } catch (error) {
    console.error('PageSpeed fetch error:', error);
    throw error;
  }
}
