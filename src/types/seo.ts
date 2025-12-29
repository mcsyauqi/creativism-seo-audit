export interface SEOAuditRequest {
  url: string;
  email: string;
  name?: string;
}

export interface MetaTagsResult {
  title: {
    exists: boolean;
    content: string;
    length: number;
    isOptimal: boolean;
  };
  description: {
    exists: boolean;
    content: string;
    length: number;
    isOptimal: boolean;
  };
  viewport: boolean;
  canonical: {
    exists: boolean;
    url: string;
  };
  lang: {
    exists: boolean;
    value: string;
  };
  charset: boolean;
}

export interface HeadingsResult {
  h1: {
    count: number;
    content: string[];
    isOptimal: boolean;
  };
  h2: {
    count: number;
    content: string[];
  };
  h3: {
    count: number;
  };
  h4: {
    count: number;
  };
  h5: {
    count: number;
  };
  h6: {
    count: number;
  };
  hierarchyValid: boolean;
  longHeadings: string[];
}

export interface ImagesResult {
  total: number;
  withAlt: number;
  withoutAlt: number;
  withLazyLoading: number;
  withDimensions: number;
  missingAltImages: string[];
}

export interface LinksResult {
  total: number;
  internal: number;
  external: number;
  withAnchorText: number;
  nofollow: number;
}

export interface TechnicalResult {
  https: boolean;
  robotsTxt: boolean;
  sitemapXml: boolean;
  favicon: boolean;
  doctype: boolean;
}

export interface ContentResult {
  wordCount: number;
  htmlSize: number;
  textToHtmlRatio: number;
  paragraphCount: number;
  isWordCountOptimal: boolean;
  isHtmlSizeOptimal: boolean;
  isRatioOptimal: boolean;
}

export interface SocialTagsResult {
  ogTitle: boolean;
  ogDescription: boolean;
  ogImage: boolean;
  twitterCard: boolean;
}

export interface SchemaResult {
  jsonLd: boolean;
  jsonLdTypes: string[];
  microdata: boolean;
}

export interface CoreWebVitals {
  lcp: {
    value: number;
    unit: string;
    score: string;
  };
  fid?: {
    value: number;
    unit: string;
    score: string;
  };
  cls: {
    value: number;
    unit: string;
    score: string;
  };
  fcp: {
    value: number;
    unit: string;
    score: string;
  };
  ttfb: {
    value: number;
    unit: string;
    score: string;
  };
}

export interface PageSpeedResult {
  mobile: {
    score: number;
    coreWebVitals: CoreWebVitals;
  };
  desktop: {
    score: number;
    coreWebVitals: CoreWebVitals;
  };
}

export interface SEOIssue {
  id: string;
  category: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  recommendation: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'low' | 'medium' | 'high';
}

export interface CategoryScore {
  name: string;
  score: number;
  maxScore: number;
  percentage: number;
  issues: SEOIssue[];
}

export interface AIRecommendation {
  priority: number;
  title: string;
  description: string;
  steps: string[];
}

export interface SEOAuditResult {
  url: string;
  timestamp: string;
  overallScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  metaTags: MetaTagsResult;
  headings: HeadingsResult;
  images: ImagesResult;
  links: LinksResult;
  technical: TechnicalResult;
  content: ContentResult;
  socialTags: SocialTagsResult;
  schema: SchemaResult;
  pageSpeed?: PageSpeedResult;
  issues: SEOIssue[];
  categories: CategoryScore[];
  aiRecommendations?: AIRecommendation[];
  criticalIssuesCount: number;
  warningIssuesCount: number;
  passedChecks: number;
  totalChecks: number;
}
