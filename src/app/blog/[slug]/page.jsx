export const dynamic = 'force-dynamic';
export async function generateStaticParams() { return []; }

import Link from 'next/link';
import { SEO_TITLES } from '@/lib/seoTitles';
import { notFound } from 'next/navigation';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import { getAllPosts, getAllProjects, getPostBySlug } from '@/lib/contentful';
import ProjectGrid from '@/components/ProjectGrid';
import VoiceLiftDemo from '@/components/VoiceLiftDemo';
import { noteCard, postTopic, projectCard, readMinutes } from '@/lib/catalog';
import { tableAndLinkNodes } from '@/components/richTextNodes';
import { RELATED_PROJECTS } from '@/lib/related';
import {
  SITE_URL, PERSON_ID, DEFAULT_OG_IMAGE, JsonLd, breadcrumbJsonLd, imageSize, imageSrcSet, imageUrl,
  pageTitle, richTextToPlain, slugPath, toDescription,
} from '@/lib/seo';

const richTextOptions = {
  renderNode: {
    // The post title is the page's only H1; demote any H1 written in the CMS body.
    [BLOCKS.HEADING_1]: (_node, children) => <h2>{children}</h2>,
    [BLOCKS.LIST_ITEM]: (_node, children) => <li className="[&_p]:mb-0">{children}</li>,
    ...tableAndLinkNodes,
    [BLOCKS.EMBEDDED_ASSET]: (node) => (
      <img
        src={imageUrl(node.data.target)}
        alt={node.data.target.fields.description || node.data.target.fields.title}
        loading="lazy"
        {...imageSize(node.data.target)}
      />
    ),
  },
};

function decodeSlug(slug) {
  try { return decodeURIComponent(slug); } catch { return slug; }
}

function postDescription(post) {
  const { summary, excerpt, contentText, title } = post.fields;
  return toDescription(summary || excerpt || richTextToPlain(contentText, { bodyOnly: true }) || title);
}

export async function generateMetadata({ params }) {
  const post = await getPostBySlug(decodeSlug(params.slug));
  if (!post) return { title: 'Article not found', robots: { index: false } };

  const { title, slug, heroImage, publishDate, tags } = post.fields;
  const path = slugPath('/blog', slug);
  const description = postDescription(post);
  const image = imageUrl(heroImage, 1200);

  return {
    title: pageTitle(SEO_TITLES[slug] || title),
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: 'Kithnuwan Silva',
      type: 'article',
      url: `${SITE_URL}${path}`,
      title,
      description,
      publishedTime: publishDate,
      modifiedTime: post.sys.updatedAt,
      authors: [SITE_URL],
      tags: tags || undefined,
      images: image ? [{ url: image, alt: title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const post = await getPostBySlug(decodeSlug(params.slug));
  if (!post) notFound();

  const { title, slug, heroImage, publishDate, contentText, tags } = post.fields;
  const path = slugPath('/blog', slug);
  const image = imageUrl(heroImage);
  const plain = richTextToPlain(contentText);
  const relatedSlugs = RELATED_PROJECTS[slug] || [];
  const allProjects = relatedSlugs.length ? await getAllProjects() : [];
  const related = relatedSlugs
    .map((s) => allProjects.find((p) => p.fields.slug === s))
    .filter(Boolean)
    .map(projectCard);
  const topic = postTopic(post.fields);
  const summary = post.fields.summary || post.fields.excerpt;
  const others = (await getAllPosts()).filter((p) => p.fields.slug !== slug).map(noteCard);
  const next = [...others.filter((n) => n.topic === topic), ...others.filter((n) => n.topic !== topic)].slice(0, 4);

  const schema = {
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${SITE_URL}${path}#article`,
        headline: title,
        description: postDescription(post),
        url: `${SITE_URL}${path}`,
        mainEntityOfPage: `${SITE_URL}${path}`,
        image: image || `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        datePublished: publishDate,
        dateModified: post.sys.updatedAt,
        wordCount: plain ? plain.split(/\s+/).filter(Boolean).length : undefined,
        ...(tags?.length ? { keywords: tags.join(', ') } : {}),
        inLanguage: 'en',
        author: { '@id': PERSON_ID, '@type': 'Person', name: 'Kithnuwan Silva', url: SITE_URL },
        publisher: { '@id': PERSON_ID },
      },
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: title, path },
      ]),
    ],
  };

  const updated = post.sys.updatedAt && publishDate
    && new Date(post.sys.updatedAt).toDateString() !== new Date(publishDate).toDateString();
  const fmt = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <article>
      <JsonLd data={schema} />
      <header className="page-head">
        <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link> / <Link href="/blog">Field notes</Link></nav>
        <h1 className="d1 up max-w-[1100px]">{title}</h1>
        {summary && <p className="up up2 mt-6 max-w-3xl text-xl">{summary}</p>}
        <p className="up up3 mt-6 text-[var(--text-secondary)]">
          By <Link href="/#about" rel="author" className="text-[var(--text-primary)] hover:text-[var(--accent)]">Kithnuwan Silva</Link>
          {publishDate && <>, <time dateTime={publishDate}>{fmt(publishDate)}</time></>}
          {updated && <> (updated <time dateTime={post.sys.updatedAt}>{fmt(post.sys.updatedAt)}</time>)</>}
          <span className="block">{topic}, {readMinutes(contentText)} min read</span>
        </p>
      </header>
      {image && (
        <div className="wide-pic zoom">
          <img src={image} alt={heroImage.fields.description || title} srcSet={imageSrcSet(heroImage, [640, 1080, 1600])} sizes="100vw" fetchPriority="high" {...imageSize(heroImage)} />
        </div>
      )}
      <div className="paper band">
        <div className="reading">
          {slug === 'what-is-voice-lift-system' && <VoiceLiftDemo headingLevel="h2" />}
          {documentToReactComponents(contentText, richTextOptions)}
          <aside aria-label="About the author" className="flex gap-5 items-center border-t border-[var(--border)] !mt-14 pt-7">
            <img src="/assets/images/home/portrait-blue-760.webp" alt="" className="!w-16 !h-16 !rounded-full object-cover object-top flex-none bg-[#17232e]" />
            <p className="text-base">
              <strong>Kithnuwan Silva</strong> is Head of System Integrations at Anscom Limited, with 20+ years designing AV, broadcast and unified
              communications systems across Sri Lanka. CCNA, Dante Level 2.
            </p>
          </aside>
        </div>
      </div>
      {related.length > 0 && (
        <section className="band">
          <h2 className="d2 rise mb-9">See it in real rooms</h2>
          <ProjectGrid projects={related} headingLevel="h3" showTags={false} />
        </section>
      )}
      <section className="band band-panel split">
        <div className="rise">
          <h2 className="d2">Read next</h2>
          <Link href="/blog" className="cta-line mt-7">See all field notes</Link>
        </div>
        <div>
          {next.map((n) => (
            <Link key={n.id} href={n.href} className="row row-note">
              <strong>{n.title}</strong>
              <span>{n.topic}, {n.minutes} min read</span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
