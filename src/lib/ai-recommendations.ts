import type { SEOAuditResult, AIRecommendation } from '@/types/seo';

export async function generateAIRecommendations(auditResult: SEOAuditResult): Promise<AIRecommendation[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY not set');
    return getDefaultRecommendations(auditResult);
  }

  const criticalIssues = auditResult.issues.filter(i => i.severity === 'critical');
  const warningIssues = auditResult.issues.filter(i => i.severity === 'warning');

  const prompt = `Anda adalah seorang SEO expert dari Creativism Digital Marketing Agency. Berdasarkan hasil audit SEO berikut, berikan 5 rekomendasi prioritas utama dalam format JSON.

URL yang diaudit: ${auditResult.url}
Skor SEO: ${auditResult.overallScore}/100 (Grade: ${auditResult.grade})

Masalah Kritis (${criticalIssues.length}):
${criticalIssues.map(i => `- ${i.title}: ${i.description}`).join('\n')}

Masalah Warning (${warningIssues.length}):
${warningIssues.map(i => `- ${i.title}: ${i.description}`).join('\n')}

Data Analisis:
- Title: ${auditResult.metaTags.title.exists ? `"${auditResult.metaTags.title.content}" (${auditResult.metaTags.title.length} karakter)` : 'Tidak ada'}
- Meta Description: ${auditResult.metaTags.description.exists ? `${auditResult.metaTags.description.length} karakter` : 'Tidak ada'}
- H1: ${auditResult.headings.h1.count} buah
- Gambar tanpa alt: ${auditResult.images.withoutAlt} dari ${auditResult.images.total}
- HTTPS: ${auditResult.technical.https ? 'Ya' : 'Tidak'}
- Word Count: ${auditResult.content.wordCount} kata
- Robots.txt: ${auditResult.technical.robotsTxt ? 'Ada' : 'Tidak ada'}
- Sitemap: ${auditResult.technical.sitemapXml ? 'Ada' : 'Tidak ada'}
- Schema Markup: ${auditResult.schema.jsonLd ? 'Ada' : 'Tidak ada'}

Berikan respons HANYA dalam format JSON array seperti ini (tanpa markdown code block):
[
  {
    "priority": 1,
    "title": "Judul Rekomendasi",
    "description": "Penjelasan singkat mengapa ini penting",
    "steps": ["Langkah 1", "Langkah 2", "Langkah 3"]
  }
]

Berikan 5 rekomendasi dengan prioritas berdasarkan impact terhadap SEO.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error('Anthropic API error:', response.status);
      return getDefaultRecommendations(auditResult);
    }

    const data = await response.json();
    const content = data.content?.[0]?.text;

    if (!content) {
      return getDefaultRecommendations(auditResult);
    }

    // Parse JSON from response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const recommendations: AIRecommendation[] = JSON.parse(jsonMatch[0]);
      return recommendations.slice(0, 5);
    }

    return getDefaultRecommendations(auditResult);
  } catch (error) {
    console.error('AI recommendation error:', error);
    return getDefaultRecommendations(auditResult);
  }
}

function getDefaultRecommendations(auditResult: SEOAuditResult): AIRecommendation[] {
  const recommendations: AIRecommendation[] = [];
  let priority = 1;

  // Based on issues, generate default recommendations
  const criticalIssues = auditResult.issues.filter(i => i.severity === 'critical');
  const warningIssues = auditResult.issues.filter(i => i.severity === 'warning');

  // Add recommendations based on issues
  if (!auditResult.metaTags.title.exists || !auditResult.metaTags.title.isOptimal) {
    recommendations.push({
      priority: priority++,
      title: 'Optimalkan Title Tag',
      description: 'Title tag adalah salah satu faktor SEO terpenting. Title yang baik meningkatkan CTR di hasil pencarian.',
      steps: [
        'Buat title yang unik dan deskriptif (30-60 karakter)',
        'Masukkan kata kunci utama di awal title',
        'Tambahkan nama brand di akhir title',
        'Hindari keyword stuffing',
      ],
    });
  }

  if (!auditResult.metaTags.description.exists || !auditResult.metaTags.description.isOptimal) {
    recommendations.push({
      priority: priority++,
      title: 'Perbaiki Meta Description',
      description: 'Meta description muncul di hasil pencarian dan mempengaruhi keputusan user untuk mengklik.',
      steps: [
        'Tulis meta description 120-160 karakter',
        'Masukkan kata kunci utama secara natural',
        'Gunakan call-to-action yang menarik',
        'Buat unik untuk setiap halaman',
      ],
    });
  }

  if (auditResult.headings.h1.count !== 1) {
    recommendations.push({
      priority: priority++,
      title: 'Perbaiki Struktur Heading H1',
      description: 'H1 membantu search engine memahami topik utama halaman.',
      steps: [
        'Gunakan hanya 1 H1 per halaman',
        'Masukkan kata kunci utama di H1',
        'Pastikan H1 menggambarkan isi halaman',
        'Tempatkan H1 di bagian atas konten',
      ],
    });
  }

  if (auditResult.images.withoutAlt > 0) {
    recommendations.push({
      priority: priority++,
      title: 'Tambahkan Alt Text pada Gambar',
      description: 'Alt text membantu SEO dan aksesibilitas website.',
      steps: [
        'Identifikasi gambar yang belum memiliki alt text',
        'Tulis deskripsi yang relevan untuk setiap gambar',
        'Masukkan kata kunci jika sesuai konteks',
        'Hindari alt text yang terlalu panjang',
      ],
    });
  }

  if (!auditResult.technical.robotsTxt || !auditResult.technical.sitemapXml) {
    recommendations.push({
      priority: priority++,
      title: 'Lengkapi File Technical SEO',
      description: 'Robots.txt dan sitemap.xml membantu search engine memahami struktur website.',
      steps: [
        'Buat file robots.txt di root domain',
        'Generate sitemap.xml dengan semua URL penting',
        'Submit sitemap ke Google Search Console',
        'Pastikan tidak ada halaman penting yang di-block',
      ],
    });
  }

  if (!auditResult.content.isWordCountOptimal) {
    recommendations.push({
      priority: priority++,
      title: 'Tingkatkan Jumlah Konten',
      description: 'Konten yang komprehensif cenderung ranking lebih baik di Google.',
      steps: [
        'Tambahkan konten berkualitas minimal 300 kata',
        'Bahas topik secara mendalam dan komprehensif',
        'Gunakan heading untuk struktur yang jelas',
        'Tambahkan gambar dan media pendukung',
      ],
    });
  }

  if (!auditResult.schema.jsonLd) {
    recommendations.push({
      priority: priority++,
      title: 'Implementasi Schema Markup',
      description: 'Schema markup membantu rich snippets muncul di hasil pencarian.',
      steps: [
        'Pilih schema type yang sesuai (Article, Product, LocalBusiness, dll)',
        'Implementasi menggunakan JSON-LD',
        'Test dengan Google Rich Results Test',
        'Tambahkan semua property yang direkomendasikan',
      ],
    });
  }

  // If we have less than 5, add general recommendations
  if (recommendations.length < 5) {
    recommendations.push({
      priority: priority++,
      title: 'Monitor dan Analisis Performa',
      description: 'Pemantauan berkelanjutan penting untuk kesuksesan SEO.',
      steps: [
        'Setup Google Search Console',
        'Pantau ranking kata kunci utama',
        'Analisis traffic organik secara berkala',
        'Lakukan audit SEO rutin setiap bulan',
      ],
    });
  }

  if (recommendations.length < 5) {
    recommendations.push({
      priority: priority++,
      title: 'Optimalkan Kecepatan Website',
      description: 'Core Web Vitals adalah faktor ranking Google.',
      steps: [
        'Kompres gambar dengan format WebP',
        'Implementasi lazy loading',
        'Minify CSS dan JavaScript',
        'Gunakan CDN untuk file static',
      ],
    });
  }

  return recommendations.slice(0, 5);
}
