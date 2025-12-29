interface LeadData {
  timestamp: string;
  url: string;
  email: string;
  name: string;
  score: number;
  grade: string;
  criticalIssues: number;
  source: string;
}

export async function sendToZapier(data: LeadData): Promise<boolean> {
  const webhookUrl = process.env.ZAPIER_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('ZAPIER_WEBHOOK_URL not set');
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      console.error('Zapier webhook error:', response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Zapier webhook error:', error);
    return false;
  }
}

export function createLeadData(
  url: string,
  email: string,
  name: string,
  score: number,
  grade: string,
  criticalIssues: number
): LeadData {
  return {
    timestamp: new Date().toISOString(),
    url,
    email,
    name: name || 'Not provided',
    score,
    grade,
    criticalIssues,
    source: 'Creativism SEO Audit Tool',
  };
}
