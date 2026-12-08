import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://portfolio.lokeshbora.workers.dev';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Lokesh Bora — Finance & Risk',
  description:
    'Explore the finance, risk, econometrics and asset-servicing work of Lokesh Bora.',
  keywords: [
    'Finance Analyst',
    'Data Analyst',
    'Power BI',
    'Advanced Excel',
    'Python',
    'Risk Analyst',
    'Investment Operations',
    'Financial Analytics',
    'Business Intelligence',
    'Ireland',
    'Cork',
  ],
  authors: [{ name: 'Lokesh Bora' }],
  creator: 'Lokesh Bora',
  openGraph: {
    type: 'website',
    url: siteUrl,
    title: 'Lokesh Bora — Finance & Risk',
    description: 'Explore my work in finance, risk, econometrics and asset servicing.',
    siteName: 'Lokesh Bora Portfolio',
  },
  twitter: {
    card: 'summary',
    title: 'Lokesh Bora — Finance & Risk',
    description: 'Explore my work in finance, risk, econometrics and asset servicing.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
