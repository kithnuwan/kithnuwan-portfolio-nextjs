export const dynamic = 'force-dynamic';

import FieldNotes from '@/components/FieldNotes';
import { noteCard } from '@/lib/catalog';
import { getAllPosts } from '@/lib/contentful';
import { SITE_URL, JsonLd, breadcrumbJsonLd, pageTitle, slugPath } from '@/lib/seo';

const DESCRIPTION = 'Articles and case studies on AV system design, broadcast technology, courtroom technology and unified communications in Sri Lanka by Kithnuwan Silva.';

export const metadata = {
  title: pageTitle('Blog — AV, Broadcast & Unified Communications Articles'),
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: {
    siteName: 'Kithnuwan Silva',
    type: 'website',
    url: `${SITE_URL}/blog`,
    title: 'Blog — AV, Broadcast & Unified Communications Articles | Kithnuwan Silva',
    description: DESCRIPTION,
    images: [{ url: '/assets/images/og-default.jpg', width: 1200, height: 630, alt: 'Kithnuwan Silva' }],
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  const schema = {
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        name: 'Kithnuwan Silva — Blog',
        url: `${SITE_URL}/blog`,
        description: DESCRIPTION,
        author: { '@id': `${SITE_URL}/#person` },
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.fields.title,
          url: `${SITE_URL}${slugPath('/blog', p.fields.slug)}`,
          datePublished: p.fields.publishDate,
        })),
      },
      breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <header className="page-head">
        <h1 className="d1 up">Field notes</h1>
        <p className="up up2 mt-5 max-w-2xl text-xl">
          Plain answers from real installations in Sri Lanka, for people who buy, design or run AV systems.
        </p>
      </header>
      <section className="band paper">
        {posts.length === 0 ? <p>No articles available yet.</p> : <FieldNotes notes={posts.map(noteCard)} layout="cards" />}
      </section>
    </>
  );
}
