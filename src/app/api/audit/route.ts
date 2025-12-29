import { NextRequest, NextResponse } from 'next/server';
import { performSEOAudit } from '@/lib/seo-analyzer';
import { fetchPageSpeed } from '@/lib/pagespeed';
import { generateAIRecommendations } from '@/lib/ai-recommendations';
import { sendToZapier, createLeadData } from '@/lib/zapier';
import type { SEOAuditResult } from '@/types/seo';

export const maxDuration = 60; // Allow up to 60 seconds for the audit

function isValidUrl(urlString: string): boolean {
  try {
    let url = urlString.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, email, name } = body;

    // Validate inputs
    if (!url || !isValidUrl(url)) {
      return NextResponse.json(
        { error: 'URL tidak valid. Pastikan format URL benar.' },
        { status: 400 }
      );
    }

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Email tidak valid. Pastikan format email benar.' },
        { status: 400 }
      );
    }

    // Perform SEO audit
    let auditResult: SEOAuditResult;
    try {
      auditResult = await performSEOAudit(url);
    } catch (error) {
      console.error('SEO audit error:', error);
      return NextResponse.json(
        { error: 'Gagal mengaudit website. Pastikan URL dapat diakses.' },
        { status: 500 }
      );
    }

    // Fetch PageSpeed data (non-blocking - don't fail if this errors)
    try {
      const pageSpeedResult = await fetchPageSpeed(auditResult.url);
      auditResult.pageSpeed = pageSpeedResult;
    } catch (error) {
      console.error('PageSpeed error (continuing without it):', error);
      // Continue without PageSpeed data
    }

    // Generate AI recommendations (non-blocking)
    try {
      const recommendations = await generateAIRecommendations(auditResult);
      auditResult.aiRecommendations = recommendations;
    } catch (error) {
      console.error('AI recommendations error (continuing without it):', error);
      // Continue without AI recommendations
    }

    // Send lead to Zapier (non-blocking)
    try {
      const leadData = createLeadData(
        url,
        email,
        name || '',
        auditResult.overallScore,
        auditResult.grade,
        auditResult.criticalIssuesCount
      );
      await sendToZapier(leadData);
    } catch (error) {
      console.error('Zapier error (continuing):', error);
      // Continue even if Zapier fails
    }

    return NextResponse.json(auditResult);
  } catch (error) {
    console.error('Audit API error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
