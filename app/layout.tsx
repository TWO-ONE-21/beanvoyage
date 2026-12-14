import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { MotionAdapter } from '@/components/MotionAdapter';
import { azeretMono, switzer, zodiak } from './fonts';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beanvoyage-univroyal.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'BeanVoyage | Kurasi Kopi Spesialti Nusantara',
    template: '%s | BeanVoyage',
  },
  description:
    'Platform kurasi dan langganan biji kopi spesialti single-origin Indonesia dengan kalibrasi profil rasa, kisah petani lokal, serta integrasi pengiriman dan QRIS dinamis.',
  alternates: {
    canonical: './',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'BeanVoyage',
    title: 'BeanVoyage | Kurasi Kopi Spesialti Nusantara',
    description:
      'Temukan biji kopi spesialti Nusantara yang sesuai selera Anda melalui kuis profil rasa dan kisah panen petani lokal.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BeanVoyage | Kurasi Kopi Spesialti Nusantara',
    description:
      'Kurasi single-origin Indonesia dengan kalibrasi cita rasa dan pengiriman langsung dari kebun.',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'BeanVoyage',
  url: siteUrl,
  description:
    'Platform kurasi dan langganan kopi spesialti single-origin Indonesia berbasis kalibrasi profil rasa dan E-CRM.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${zodiak.variable} ${switzer.variable} ${azeretMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--ground)] text-[var(--ink)] antialiased selection:bg-[var(--accent)] selection:text-[#FFFDF8]">
        <a className="bv-skip-link" href="#main">
          Lewati ke konten utama
        </a>

        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#FAF7F0]">
              BeanVoyage · Nusantara
            </span>
          </div>
        </div>

        <SiteHeader />

        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <SiteFooter />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <MotionAdapter />
      </body>
    </html>
  );
}
