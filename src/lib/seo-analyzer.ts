import { load } from 'cheerio';
import type {
  MetaTagsResult,
  HeadingsResult,
  ImagesResult,
  LinksResult,
  TechnicalResult,
  ContentResult,
  SocialTagsResult,
  SchemaResult,
  SEOIssue,
  CategoryScore,
  SEOAuditResult,
} from '@/types/seo';

type CheerioAPI = ReturnType<typeof load>;

export async function fetchPage(url: string): Promise<{ html: string; statusCode: number }> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; CreativismSEOBot/1.0; +https://creativism.id)',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'id,en;q=0.9',
    },
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch page: ${response.status} ${response.statusText}`);
  }

  const html = await response.text();
  return { html, statusCode: response.status };
}

export async function checkResourceExists(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CreativismSEOBot/1.0; +https://creativism.id)',
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function analyzeMetaTags($: CheerioAPI): MetaTagsResult {
  const title = $('title').text().trim();
  const description = $('meta[name="description"]').attr('content') || '';
  const viewport = $('meta[name="viewport"]').length > 0;
  const canonical = $('link[rel="canonical"]').attr('href') || '';
  const lang = $('html').attr('lang') || '';
  const charset = $('meta[charset]').length > 0 || $('meta[http-equiv="Content-Type"]').length > 0;

  return {
    title: {
      exists: title.length > 0,
      content: title,
      length: title.length,
      isOptimal: title.length >= 30 && title.length <= 60,
    },
    description: {
      exists: description.length > 0,
      content: description,
      length: description.length,
      isOptimal: description.length >= 120 && description.length <= 160,
    },
    viewport,
    canonical: {
      exists: canonical.length > 0,
      url: canonical,
    },
    lang: {
      exists: lang.length > 0,
      value: lang,
    },
    charset,
  };
}

export function analyzeHeadings($: CheerioAPI): HeadingsResult {
  const h1Content: string[] = [];
  const h2Content: string[] = [];
  const longHeadings: string[] = [];

  let h1Count = 0;
  let h2Count = 0;
  let h3Count = 0;
  let h4Count = 0;
  let h5Count = 0;
  let h6Count = 0;

  $('h1').each((_, el) => {
    h1Count++;
    const text = $(el).text().trim();
    h1Content.push(text);
    if (text.length > 70) longHeadings.push(text);
  });

  $('h2').each((_, el) => {
    h2Count++;
    const text = $(el).text().trim();
    h2Content.push(text);
    if (text.length > 70) longHeadings.push(text);
  });

  $('h3').each((_, el) => {
    h3Count++;
    const text = $(el).text().trim();
    if (text.length > 70) longHeadings.push(text);
  });

  $('h4').each(() => h4Count++);
  $('h5').each(() => h5Count++);
  $('h6').each(() => h6Count++);

  // Check heading hierarchy
  let hierarchyValid = true;
  const headings = $('h1, h2, h3, h4, h5, h6');
  let lastLevel = 0;

  headings.each((_, el) => {
    const element = el as { tagName?: string; name?: string };
    const tagName = (element.tagName || element.name || '').toLowerCase();
    const level = parseInt(tagName.charAt(1)) || 0;
    if (level > lastLevel + 1 && lastLevel !== 0) {
      hierarchyValid = false;
    }
    lastLevel = level;
  });

  return {
    h1: {
      count: h1Count,
      content: h1Content,
      isOptimal: h1Count === 1,
    },
    h2: {
      count: h2Count,
      content: h2Content,
    },
    h3: { count: h3Count },
    h4: { count: h4Count },
    h5: { count: h5Count },
    h6: { count: h6Count },
    hierarchyValid,
    longHeadings,
  };
}

export function analyzeImages($: CheerioAPI): ImagesResult {
  let total = 0;
  let withAlt = 0;
  let withoutAlt = 0;
  let withLazyLoading = 0;
  let withDimensions = 0;
  const missingAltImages: string[] = [];

  $('img').each((_, el) => {
    total++;
    const $img = $(el);
    const alt = $img.attr('alt');
    const src = $img.attr('src') || $img.attr('data-src') || '';
    const loading = $img.attr('loading');
    const width = $img.attr('width');
    const height = $img.attr('height');

    if (alt !== undefined && alt.trim() !== '') {
      withAlt++;
    } else {
      withoutAlt++;
      if (src && missingAltImages.length < 5) {
        missingAltImages.push(src);
      }
    }

    if (loading === 'lazy') {
      withLazyLoading++;
    }

    if (width && height) {
      withDimensions++;
    }
  });

  return {
    total,
    withAlt,
    withoutAlt,
    withLazyLoading,
    withDimensions,
    missingAltImages,
  };
}

export function analyzeLinks($: CheerioAPI, baseUrl: string): LinksResult {
  let total = 0;
  let internal = 0;
  let external = 0;
  let withAnchorText = 0;
  let nofollow = 0;

  const baseHost = new URL(baseUrl).hostname;

  $('a[href]').each((_, el) => {
    total++;
    const $link = $(el);
    const href = $link.attr('href') || '';
    const text = $link.text().trim();
    const rel = $link.attr('rel') || '';

    if (text.length > 0) {
      withAnchorText++;
    }

    if (rel.includes('nofollow')) {
      nofollow++;
    }

    try {
      if (href.startsWith('/') || href.startsWith('#')) {
        internal++;
      } else if (href.startsWith('http')) {
        const linkHost = new URL(href).hostname;
        if (linkHost === baseHost || linkHost.endsWith('.' + baseHost)) {
          internal++;
        } else {
          external++;
        }
      } else if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
        // Skip these
        total--;
      } else {
        internal++;
      }
    } catch {
      internal++;
    }
  });

  return {
    total,
    internal,
    external,
    withAnchorText,
    nofollow,
  };
}

export function analyzeContent($: CheerioAPI, html: string): ContentResult {
  // Remove scripts and styles
  const $clone = load(html);
  $clone('script, style, noscript').remove();

  const text = $clone('body').text().replace(/\s+/g, ' ').trim();
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const wordCount = words.length;

  const htmlSize = Buffer.byteLength(html, 'utf8');
  const textSize = Buffer.byteLength(text, 'utf8');
  const textToHtmlRatio = htmlSize > 0 ? (textSize / htmlSize) * 100 : 0;

  let paragraphCount = 0;
  $('p').each(() => paragraphCount++);

  return {
    wordCount,
    htmlSize,
    textToHtmlRatio: Math.round(textToHtmlRatio * 100) / 100,
    paragraphCount,
    isWordCountOptimal: wordCount >= 300,
    isHtmlSizeOptimal: htmlSize <= 500 * 1024, // 500KB
    isRatioOptimal: textToHtmlRatio >= 10,
  };
}

export function analyzeSocialTags($: CheerioAPI): SocialTagsResult {
  return {
    ogTitle: $('meta[property="og:title"]').length > 0,
    ogDescription: $('meta[property="og:description"]').length > 0,
    ogImage: $('meta[property="og:image"]').length > 0,
    twitterCard: $('meta[name="twitter:card"]').length > 0,
  };
}

export function analyzeSchema($: CheerioAPI): SchemaResult {
  const jsonLdScripts = $('script[type="application/ld+json"]');
  const jsonLdTypes: string[] = [];

  jsonLdScripts.each((_, el) => {
    try {
      const content = $(el).html();
      if (content) {
        const data = JSON.parse(content);
        if (data['@type']) {
          jsonLdTypes.push(data['@type']);
        } else if (Array.isArray(data)) {
          data.forEach((item: { '@type'?: string }) => {
            if (item['@type']) jsonLdTypes.push(item['@type']);
          });
        }
      }
    } catch {
      // Invalid JSON
    }
  });

  // Check for microdata
  const microdata = $('[itemscope]').length > 0;

  return {
    jsonLd: jsonLdScripts.length > 0,
    jsonLdTypes,
    microdata,
  };
}

export function generateIssues(
  metaTags: MetaTagsResult,
  headings: HeadingsResult,
  images: ImagesResult,
  links: LinksResult,
  technical: TechnicalResult,
  content: ContentResult,
  socialTags: SocialTagsResult,
  schema: SchemaResult
): SEOIssue[] {
  const issues: SEOIssue[] = [];

  // Meta Tags Issues
  if (!metaTags.title.exists) {
    issues.push({
      id: 'title-missing',
      category: 'Meta Tags',
      severity: 'critical',
      title: 'Title Tag Tidak Ada',
      description: 'Halaman tidak memiliki title tag.',
      recommendation: 'Tambahkan title tag dengan panjang 30-60 karakter.',
      impact: 'high',
      effort: 'low',
    });
  } else if (!metaTags.title.isOptimal) {
    issues.push({
      id: 'title-length',
      category: 'Meta Tags',
      severity: 'warning',
      title: 'Panjang Title Tag Tidak Optimal',
      description: `Title tag memiliki ${metaTags.title.length} karakter. Panjang optimal adalah 30-60 karakter.`,
      recommendation: metaTags.title.length < 30
        ? 'Tambahkan lebih banyak kata kunci relevan ke title tag.'
        : 'Persingkat title tag agar tidak terpotong di hasil pencarian.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!metaTags.description.exists) {
    issues.push({
      id: 'description-missing',
      category: 'Meta Tags',
      severity: 'critical',
      title: 'Meta Description Tidak Ada',
      description: 'Halaman tidak memiliki meta description.',
      recommendation: 'Tambahkan meta description dengan panjang 120-160 karakter.',
      impact: 'high',
      effort: 'low',
    });
  } else if (!metaTags.description.isOptimal) {
    issues.push({
      id: 'description-length',
      category: 'Meta Tags',
      severity: 'warning',
      title: 'Panjang Meta Description Tidak Optimal',
      description: `Meta description memiliki ${metaTags.description.length} karakter. Panjang optimal adalah 120-160 karakter.`,
      recommendation: metaTags.description.length < 120
        ? 'Tambahkan lebih banyak informasi ke meta description.'
        : 'Persingkat meta description agar tidak terpotong di hasil pencarian.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!metaTags.viewport) {
    issues.push({
      id: 'viewport-missing',
      category: 'Meta Tags',
      severity: 'critical',
      title: 'Viewport Meta Tag Tidak Ada',
      description: 'Halaman tidak memiliki viewport meta tag.',
      recommendation: 'Tambahkan <meta name="viewport" content="width=device-width, initial-scale=1">',
      impact: 'high',
      effort: 'low',
    });
  }

  if (!metaTags.canonical.exists) {
    issues.push({
      id: 'canonical-missing',
      category: 'Meta Tags',
      severity: 'warning',
      title: 'Canonical URL Tidak Ada',
      description: 'Halaman tidak memiliki canonical URL.',
      recommendation: 'Tambahkan canonical URL untuk menghindari masalah duplikat konten.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!metaTags.lang.exists) {
    issues.push({
      id: 'lang-missing',
      category: 'Meta Tags',
      severity: 'warning',
      title: 'HTML Lang Attribute Tidak Ada',
      description: 'Tag HTML tidak memiliki atribut lang.',
      recommendation: 'Tambahkan atribut lang ke tag HTML, contoh: <html lang="id">',
      impact: 'low',
      effort: 'low',
    });
  }

  // Headings Issues
  if (headings.h1.count === 0) {
    issues.push({
      id: 'h1-missing',
      category: 'Headings',
      severity: 'critical',
      title: 'H1 Tidak Ada',
      description: 'Halaman tidak memiliki heading H1.',
      recommendation: 'Tambahkan satu H1 tag yang mengandung kata kunci utama.',
      impact: 'high',
      effort: 'low',
    });
  } else if (headings.h1.count > 1) {
    issues.push({
      id: 'h1-multiple',
      category: 'Headings',
      severity: 'warning',
      title: 'Multiple H1 Tags',
      description: `Halaman memiliki ${headings.h1.count} H1 tags. Seharusnya hanya ada 1.`,
      recommendation: 'Gunakan hanya satu H1 per halaman dan ubah yang lain menjadi H2.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!headings.hierarchyValid) {
    issues.push({
      id: 'heading-hierarchy',
      category: 'Headings',
      severity: 'warning',
      title: 'Heading Hierarchy Tidak Valid',
      description: 'Urutan heading tidak berurutan (misal: H1 langsung ke H3).',
      recommendation: 'Pastikan heading berurutan: H1 -> H2 -> H3, dst.',
      impact: 'medium',
      effort: 'medium',
    });
  }

  if (headings.longHeadings.length > 0) {
    issues.push({
      id: 'heading-length',
      category: 'Headings',
      severity: 'info',
      title: 'Heading Terlalu Panjang',
      description: `Ada ${headings.longHeadings.length} heading yang lebih dari 70 karakter.`,
      recommendation: 'Persingkat heading agar lebih mudah dibaca.',
      impact: 'low',
      effort: 'low',
    });
  }

  // Images Issues
  if (images.withoutAlt > 0) {
    issues.push({
      id: 'images-alt-missing',
      category: 'Images',
      severity: images.withoutAlt > 5 ? 'critical' : 'warning',
      title: 'Gambar Tanpa Alt Text',
      description: `${images.withoutAlt} dari ${images.total} gambar tidak memiliki alt text.`,
      recommendation: 'Tambahkan alt text deskriptif ke semua gambar.',
      impact: 'medium',
      effort: 'medium',
    });
  }

  if (images.total > 0 && images.withLazyLoading < images.total * 0.5) {
    issues.push({
      id: 'images-lazy-loading',
      category: 'Images',
      severity: 'info',
      title: 'Lazy Loading Tidak Optimal',
      description: `Hanya ${images.withLazyLoading} dari ${images.total} gambar menggunakan lazy loading.`,
      recommendation: 'Tambahkan loading="lazy" ke gambar below-the-fold.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (images.total > 0 && images.withDimensions < images.total) {
    issues.push({
      id: 'images-dimensions',
      category: 'Images',
      severity: 'info',
      title: 'Gambar Tanpa Dimensi Eksplisit',
      description: `${images.total - images.withDimensions} gambar tidak memiliki width dan height.`,
      recommendation: 'Tambahkan atribut width dan height untuk menghindari layout shift.',
      impact: 'low',
      effort: 'medium',
    });
  }

  // Technical Issues
  if (!technical.https) {
    issues.push({
      id: 'https-missing',
      category: 'Technical',
      severity: 'critical',
      title: 'Website Tidak Menggunakan HTTPS',
      description: 'Website tidak menggunakan protokol HTTPS yang aman.',
      recommendation: 'Pasang sertifikat SSL dan redirect semua traffic ke HTTPS.',
      impact: 'high',
      effort: 'medium',
    });
  }

  if (!technical.robotsTxt) {
    issues.push({
      id: 'robots-missing',
      category: 'Technical',
      severity: 'warning',
      title: 'Robots.txt Tidak Ditemukan',
      description: 'File robots.txt tidak ditemukan.',
      recommendation: 'Buat file robots.txt untuk mengontrol crawling search engine.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!technical.sitemapXml) {
    issues.push({
      id: 'sitemap-missing',
      category: 'Technical',
      severity: 'warning',
      title: 'Sitemap.xml Tidak Ditemukan',
      description: 'File sitemap.xml tidak ditemukan.',
      recommendation: 'Buat sitemap.xml dan submit ke Google Search Console.',
      impact: 'medium',
      effort: 'medium',
    });
  }

  if (!technical.favicon) {
    issues.push({
      id: 'favicon-missing',
      category: 'Technical',
      severity: 'info',
      title: 'Favicon Tidak Ditemukan',
      description: 'Website tidak memiliki favicon.',
      recommendation: 'Tambahkan favicon untuk meningkatkan branding.',
      impact: 'low',
      effort: 'low',
    });
  }

  // Content Issues
  if (!content.isWordCountOptimal) {
    issues.push({
      id: 'content-thin',
      category: 'Content',
      severity: 'warning',
      title: 'Konten Terlalu Sedikit',
      description: `Halaman hanya memiliki ${content.wordCount} kata. Minimal 300 kata direkomendasikan.`,
      recommendation: 'Tambahkan konten yang lebih lengkap dan informatif.',
      impact: 'high',
      effort: 'high',
    });
  }

  if (!content.isHtmlSizeOptimal) {
    issues.push({
      id: 'html-size',
      category: 'Content',
      severity: 'warning',
      title: 'Ukuran HTML Terlalu Besar',
      description: `Ukuran HTML adalah ${Math.round(content.htmlSize / 1024)}KB. Maksimal 500KB direkomendasikan.`,
      recommendation: 'Optimalkan HTML dengan menghapus kode yang tidak perlu.',
      impact: 'medium',
      effort: 'medium',
    });
  }

  if (!content.isRatioOptimal) {
    issues.push({
      id: 'text-ratio',
      category: 'Content',
      severity: 'info',
      title: 'Text to HTML Ratio Rendah',
      description: `Ratio text ke HTML adalah ${content.textToHtmlRatio}%. Minimal 10% direkomendasikan.`,
      recommendation: 'Tambahkan lebih banyak konten teks atau kurangi kode HTML yang berlebihan.',
      impact: 'low',
      effort: 'medium',
    });
  }

  // Social Tags Issues
  if (!socialTags.ogTitle || !socialTags.ogDescription || !socialTags.ogImage) {
    issues.push({
      id: 'og-tags-incomplete',
      category: 'Social Tags',
      severity: 'warning',
      title: 'Open Graph Tags Tidak Lengkap',
      description: 'Beberapa Open Graph tags tidak ada (title, description, atau image).',
      recommendation: 'Tambahkan og:title, og:description, dan og:image untuk sharing optimal di media sosial.',
      impact: 'medium',
      effort: 'low',
    });
  }

  if (!socialTags.twitterCard) {
    issues.push({
      id: 'twitter-card-missing',
      category: 'Social Tags',
      severity: 'info',
      title: 'Twitter Card Tidak Ada',
      description: 'Twitter Card meta tag tidak ditemukan.',
      recommendation: 'Tambahkan Twitter Card tags untuk tampilan optimal di Twitter.',
      impact: 'low',
      effort: 'low',
    });
  }

  // Schema Issues
  if (!schema.jsonLd && !schema.microdata) {
    issues.push({
      id: 'schema-missing',
      category: 'Schema',
      severity: 'warning',
      title: 'Structured Data Tidak Ditemukan',
      description: 'Halaman tidak memiliki JSON-LD atau Microdata structured data.',
      recommendation: 'Tambahkan JSON-LD schema markup sesuai dengan tipe halaman.',
      impact: 'medium',
      effort: 'medium',
    });
  }

  return issues;
}

export function calculateScores(
  metaTags: MetaTagsResult,
  headings: HeadingsResult,
  images: ImagesResult,
  links: LinksResult,
  technical: TechnicalResult,
  content: ContentResult,
  socialTags: SocialTagsResult,
  schema: SchemaResult,
  issues: SEOIssue[]
): { overallScore: number; grade: 'A' | 'B' | 'C' | 'D' | 'F'; categories: CategoryScore[] } {
  const categories: CategoryScore[] = [];

  // Meta Tags Score (25 points max)
  let metaScore = 0;
  if (metaTags.title.exists) metaScore += 5;
  if (metaTags.title.isOptimal) metaScore += 3;
  if (metaTags.description.exists) metaScore += 5;
  if (metaTags.description.isOptimal) metaScore += 3;
  if (metaTags.viewport) metaScore += 3;
  if (metaTags.canonical.exists) metaScore += 3;
  if (metaTags.lang.exists) metaScore += 2;
  if (metaTags.charset) metaScore += 1;

  categories.push({
    name: 'Meta Tags',
    score: metaScore,
    maxScore: 25,
    percentage: Math.round((metaScore / 25) * 100),
    issues: issues.filter(i => i.category === 'Meta Tags'),
  });

  // Headings Score (15 points max)
  let headingsScore = 0;
  if (headings.h1.count === 1) headingsScore += 8;
  else if (headings.h1.count > 0) headingsScore += 4;
  if (headings.h2.count > 0) headingsScore += 3;
  if (headings.hierarchyValid) headingsScore += 4;

  categories.push({
    name: 'Headings',
    score: headingsScore,
    maxScore: 15,
    percentage: Math.round((headingsScore / 15) * 100),
    issues: issues.filter(i => i.category === 'Headings'),
  });

  // Images Score (15 points max)
  let imagesScore = 15;
  if (images.total > 0) {
    const altPercentage = images.withAlt / images.total;
    imagesScore = Math.round(altPercentage * 10);
    if (images.withLazyLoading > 0) imagesScore += 2;
    if (images.withDimensions === images.total) imagesScore += 3;
  }

  categories.push({
    name: 'Images',
    score: Math.min(imagesScore, 15),
    maxScore: 15,
    percentage: Math.round((Math.min(imagesScore, 15) / 15) * 100),
    issues: issues.filter(i => i.category === 'Images'),
  });

  // Technical Score (20 points max)
  let technicalScore = 0;
  if (technical.https) technicalScore += 8;
  if (technical.robotsTxt) technicalScore += 4;
  if (technical.sitemapXml) technicalScore += 4;
  if (technical.favicon) technicalScore += 2;
  if (technical.doctype) technicalScore += 2;

  categories.push({
    name: 'Technical',
    score: technicalScore,
    maxScore: 20,
    percentage: Math.round((technicalScore / 20) * 100),
    issues: issues.filter(i => i.category === 'Technical'),
  });

  // Content Score (15 points max)
  let contentScore = 0;
  if (content.isWordCountOptimal) contentScore += 6;
  else if (content.wordCount >= 150) contentScore += 3;
  if (content.isHtmlSizeOptimal) contentScore += 4;
  if (content.isRatioOptimal) contentScore += 3;
  if (content.paragraphCount >= 3) contentScore += 2;

  categories.push({
    name: 'Content',
    score: contentScore,
    maxScore: 15,
    percentage: Math.round((contentScore / 15) * 100),
    issues: issues.filter(i => i.category === 'Content'),
  });

  // Social Tags Score (5 points max)
  let socialScore = 0;
  if (socialTags.ogTitle) socialScore += 1;
  if (socialTags.ogDescription) socialScore += 1;
  if (socialTags.ogImage) socialScore += 2;
  if (socialTags.twitterCard) socialScore += 1;

  categories.push({
    name: 'Social Tags',
    score: socialScore,
    maxScore: 5,
    percentage: Math.round((socialScore / 5) * 100),
    issues: issues.filter(i => i.category === 'Social Tags'),
  });

  // Schema Score (5 points max)
  let schemaScore = 0;
  if (schema.jsonLd) schemaScore += 4;
  if (schema.microdata) schemaScore += 1;

  categories.push({
    name: 'Schema',
    score: schemaScore,
    maxScore: 5,
    percentage: Math.round((schemaScore / 5) * 100),
    issues: issues.filter(i => i.category === 'Schema'),
  });

  const overallScore = Math.round(
    categories.reduce((sum, cat) => sum + cat.score, 0)
  );

  let grade: 'A' | 'B' | 'C' | 'D' | 'F';
  if (overallScore >= 90) grade = 'A';
  else if (overallScore >= 75) grade = 'B';
  else if (overallScore >= 60) grade = 'C';
  else if (overallScore >= 40) grade = 'D';
  else grade = 'F';

  return { overallScore, grade, categories };
}

export async function performSEOAudit(url: string): Promise<SEOAuditResult> {
  // Ensure URL has protocol
  let normalizedUrl = url.trim();
  if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
    normalizedUrl = 'https://' + normalizedUrl;
  }

  // Fetch the page
  const { html } = await fetchPage(normalizedUrl);
  const $ = load(html);

  // Parse base URL
  const urlObj = new URL(normalizedUrl);
  const baseUrl = `${urlObj.protocol}//${urlObj.hostname}`;

  // Run all analyses
  const metaTags = analyzeMetaTags($);
  const headings = analyzeHeadings($);
  const images = analyzeImages($);
  const links = analyzeLinks($, normalizedUrl);
  const content = analyzeContent($, html);
  const socialTags = analyzeSocialTags($);
  const schema = analyzeSchema($);

  // Check technical resources
  const [robotsTxt, sitemapXml] = await Promise.all([
    checkResourceExists(`${baseUrl}/robots.txt`),
    checkResourceExists(`${baseUrl}/sitemap.xml`),
  ]);

  const technical: TechnicalResult = {
    https: normalizedUrl.startsWith('https://'),
    robotsTxt,
    sitemapXml,
    favicon: $('link[rel="icon"]').length > 0 || $('link[rel="shortcut icon"]').length > 0,
    doctype: html.toLowerCase().includes('<!doctype html'),
  };

  // Generate issues
  const issues = generateIssues(
    metaTags,
    headings,
    images,
    links,
    technical,
    content,
    socialTags,
    schema
  );

  // Calculate scores
  const { overallScore, grade, categories } = calculateScores(
    metaTags,
    headings,
    images,
    links,
    technical,
    content,
    socialTags,
    schema,
    issues
  );

  const criticalIssuesCount = issues.filter(i => i.severity === 'critical').length;
  const warningIssuesCount = issues.filter(i => i.severity === 'warning').length;
  const totalChecks = 25; // Total number of checks
  const passedChecks = totalChecks - issues.length;

  return {
    url: normalizedUrl,
    timestamp: new Date().toISOString(),
    overallScore,
    grade,
    metaTags,
    headings,
    images,
    links,
    technical,
    content,
    socialTags,
    schema,
    issues,
    categories,
    criticalIssuesCount,
    warningIssuesCount,
    passedChecks: Math.max(0, passedChecks),
    totalChecks,
  };
}
