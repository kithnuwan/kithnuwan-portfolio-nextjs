import Script from 'next/script';
import './globals.css';
import { IBM_Plex_Mono, Inter, Sora } from 'next/font/google';
import Nav from '@/components/Nav';
import SiteFooter from '@/components/SiteFooter';
import FloatingCTA from '@/components/FloatingCTA';
import { Analytics } from "@vercel/analytics/next";

import { SITE_URL, PERSON_ID, DEFAULT_OG_IMAGE, HOME_DESCRIPTION, HOME_TITLE } from '@/lib/seo';
import { SOLUTIONS } from '@/lib/solutions';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const display = Sora({ subsets: ['latin'], variable: '--font-display' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex' });

// Site-wide defaults only. Each route sets its own canonical, title,
// description and Open Graph in its own metadata / generateMetadata.
export const metadata = {
  title: {
    // Kept under 60 characters for search results; HOME_TITLE is the full version for social cards.
    default: 'Kithnuwan Silva | AV Systems Architect in Sri Lanka',
    template: '%s | Kithnuwan Silva',
  },
  description: HOME_DESCRIPTION,
  keywords: 'AV solutions Sri Lanka, meeting room solutions Sri Lanka, boardroom AV Sri Lanka, Microsoft Teams Rooms Sri Lanka, video conferencing Sri Lanka, broadcast solutions Sri Lanka, video wall Sri Lanka, AV consultant Sri Lanka, AV over IP, Q-SYS, Anscom Limited, Kithnuwan Silva',
  metadataBase: new URL(SITE_URL),
  authors: [{ name: 'Kithnuwan Silva', url: SITE_URL }],
  // Plain files in /public. Give a changed icon a new name or version, because browsers hold on to old ones.
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: '16x16 32x32 48x48' },
      { url: '/icons/ks-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: { url: '/icons/ks-apple-180.png', sizes: '180x180' },
  },
  openGraph: {
    siteName: 'Kithnuwan Silva',
    locale: 'en_US',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Kithnuwan Silva, AV Systems Architect',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Kithnuwan Silva',
      description: 'Portfolio, case studies and articles on AV, broadcast and unified communications systems in Sri Lanka.',
      publisher: { '@id': PERSON_ID },
      inLanguage: 'en',
    },
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Kithnuwan Silva',
      url: SITE_URL,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      jobTitle: 'Head of System Integrations',
      description: 'Senior AV & Broadcast Systems Consultant with 20+ years of experience delivering mission-critical AV, Broadcast, and Unified Communications solutions across Sri Lanka.',
      email: 'mailto:Kithnuwan@gmail.com',
      telephone: '+94777046928',
      worksFor: {
        '@type': 'Organization',
        name: 'Anscom Limited',
        address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Colombo',
        addressCountry: 'LK',
      },
      sameAs: ['https://www.linkedin.com/in/kithnuwan-silva-70310310/'],
      hasCredential: [
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'BSc (Hons) Computer Networks & Security' },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Cisco Certified Network Associate (CCNA)', recognizedBy: { '@type': 'Organization', name: 'Cisco' } },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Dante Certification Level 2', recognizedBy: { '@type': 'Organization', name: 'Audinate' } },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Biamp Certified', recognizedBy: { '@type': 'Organization', name: 'Biamp Systems' } },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Poly Certified', recognizedBy: { '@type': 'Organization', name: 'Poly (HP)' } },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Kramer Control System Programming', recognizedBy: { '@type': 'Organization', name: 'Kramer Electronics' } },
        { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'Yealink Certified Expert', recognizedBy: { '@type': 'Organization', name: 'Yealink' } },
      ],
      knowsAbout: [
        'AV over IP',
        'Broadcast Systems',
        'Unified Communications',
        'NDI',
        'Dante Audio Networking',
        'Microsoft Teams Rooms',
        'Zoom Rooms',
        'Q-SYS',
        'Biamp Tesira',
        'Kramer Control',
        'Digital Signage',
        'Video Walls',
        'Video Conferencing',
        'Newsroom Systems',
        'Outside Broadcast',
      ],
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#service`,
      name: 'Kithnuwan Silva — AV & Broadcast Consulting',
      url: SITE_URL,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      telephone: '+94777046928',
      email: 'Kithnuwan@gmail.com',
      address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
      founder: { '@id': PERSON_ID },
      provider: { '@id': PERSON_ID },
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
      serviceType: [
        'AV System Design',
        'Broadcast Infrastructure',
        'Unified Communications',
        'AV over IP',
        'Meeting Room Solutions',
        'Video Conferencing',
        'Video Walls',
        'Smart Classrooms',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'AV Solutions',
        itemListElement: SOLUTIONS.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, url: `${SITE_URL}/solutions/${s.slug}` },
        })),
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${display.variable} ${mono.variable}`}>
      <head>
        <meta name="theme-color" content="#0B1117" />
        {/* Project and blog images are served from Contentful's image CDN */}
        <link rel="preconnect" href="https://images.ctfassets.net" crossOrigin="" />
        <link rel="dns-prefetch" href="https://images.ctfassets.net" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased">
        <Nav />
        {children}
        <SiteFooter />
        <FloatingCTA />
        <Analytics />
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-E8V36PYVG2"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-E8V36PYVG2');
            `,
          }}
        />
      </body>
    </html>
  );
}
