import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Free SEO Audit Tool | Creativism Digital Marketing",
  description: "Tool audit SEO gratis yang menganalisis website dan memberikan rekomendasi AI untuk meningkatkan peringkat search engine Anda.",
  keywords: "SEO audit, website analysis, SEO tool, free SEO checker, audit website gratis",
  authors: [{ name: "Creativism Digital Marketing Agency", url: "https://creativism.id" }],
  openGraph: {
    title: "Free SEO Audit Tool | Creativism",
    description: "Analisis SEO website Anda secara gratis dan dapatkan rekomendasi AI untuk meningkatkan peringkat.",
    url: "https://creativism.id",
    siteName: "Creativism SEO Audit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free SEO Audit Tool | Creativism",
    description: "Analisis SEO website Anda secara gratis dan dapatkan rekomendasi AI.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
