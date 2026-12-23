export const dynamic = 'force-dynamic';
export async function generateStaticParams() { return []; }

import Link from 'next/link';
import { SEO_TITLES } from '@/lib/seoTitles';
import { notFound } from 'next/navigation';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import { getAllPosts, getAllProjects, getProjectBySlug } from '@/lib/contentful';
import ProjectGrid from '@/components/ProjectGrid';
import { byNewest, noteCard, projectCard, projectType } from '@/lib/catalog';
import { PROJECT_FACTS, PROJECT_VIDEOS } from '@/lib/featured';
import { articlesForProject } from '@/lib/related';
import { mergedTags } from '@/lib/tags';
import { tableAndLinkNodes } from '@/components/richTextNodes';
import {
  SITE_URL, PERSON_ID, JsonLd, assetUrl, breadcrumbJsonLd, describeAsset, imageSize, imageSrcSet, imageUrl,
  pageTitle, richTextToPlain, slugPath, toDescription,
} from '@/lib/seo';
import { solutionForTags } from '@/lib/solutions';

const h2 = (_node, children) => <h2>{children}</h2>;
const h3 = (_node, children) => <h3>{children}</h3>;

const baseNodes = {
  [BLOCKS.PARAGRAPH]: (_node, children) => <p>{children}</p>,
  [BLOCKS.UL_LIST]: (_node, children) => <ul>{children}</ul>,
  [BLOCKS.OL_LIST]: (_node, children) => <ol>{children}</ol>,
  [BLOCKS.LIST_ITEM]: (_node, children) => <li className="[&_p]:mb-0">{children}</li>,
  ...tableAndLinkNodes,
  [BLOCKS.EMBEDDED_ASSET]: (node) => {
    const asset = node.data.target;
    if (!asset?.fields?.file) return null;
    const label = asset.fields.description || asset.fields.title;
    return asset.fields.file.contentType?.startsWith('video/') ? (
      <video
        src={assetUrl(asset)}
        title={label}
        controls
        playsInline
        preload="metadata"
       
      />
    ) : (
      <img src={imageUrl(asset)} alt={label} loading="lazy" {...imageSize(asset)} />
    );
  },
};

// The page title is the only H1, so CMS H1s render as H2. Bodies that use H3 with no
// H2 above it (most short project write-ups) render those as H2 to keep the outline unbroken.
function richTextOptions(doc) {
  const hasH2 = (doc?.content || []).some((b) => b.nodeType === BLOCKS.HEADING_1 || b.nodeType === BLOCKS.HEADING_2);
  return {
    renderNode: { ...baseNodes, [BLOCKS.HEADING_1]: h2, [BLOCKS.HEADING_2]: h2, [BLOCKS.HEADING_3]: hasH2 ? h3 : h2 },
  };
}

function decodeSlug(slug) {
  try { return decodeURIComponent(slug); } catch { return slug; }
}

function projectDescription(project) {
  const { summary, detailedContent, client, title } = project.fields;
  let text = summary || richTextToPlain(detailedContent, { bodyOnly: true }) || title;
  // One-line summaries make thin snippets; add who and where.
  if (text.length < 90) text = `${text.replace(/\.?$/, '.')} ${client ? `An AV project for ${client}` : 'An AV project'} in Sri Lanka, designed and delivered by Kithnuwan Silva.`;
  return toDescription(text);
}

export async function generateMetadata({ params }) {
  const project = await getProjectBySlug(decodeSlug(params.slug));
  if (!project) return { title: 'Project not found', robots: { index: false } };

  const { title, slug, heroImage } = project.fields;
  const path = slugPath('/projects', slug);
  const description = projectDescription(project);
  const image = imageUrl(heroImage, 1200);

  return {
    title: pageTitle(SEO_TITLES[slug] || title),
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: 'Kithnuwan Silva',
      type: 'article',
      url: `${SITE_URL}${path}`,
      title: `${title} | Kithnuwan Silva`,
      description,
      images: image ? [{ url: image, alt: title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Kithnuwan Silva`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProjectPage({ params }) {
  const project = await getProjectBySlug(decodeSlug(params.slug));
  if (!project) notFound();

  const { title, slug, summary, heroImage, detailedContent, gallery, client, year, tags } = project.fields;
  const solution = solutionForTags(tags);
  const path = slugPath('/projects', slug);
  const image = imageUrl(heroImage);

  const type = projectType(project.fields);
  const facts = PROJECT_FACTS[slug];
  const video = PROJECT_VIDEOS[slug];
  // Many short write-ups open with their own summary; don't print it twice.
  const flat = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const lead = flat(richTextToPlain(detailedContent)).startsWith(flat(summary)) ? null : summary;
  const [allProjects, allPosts] = await Promise.all([getAllProjects(), getAllPosts()]);
  const noteSlugs = articlesForProject(slug);
  const notes = allPosts.filter((p) => noteSlugs.includes(p.fields.slug)).slice(0, 4).map(noteCard);
  // Same kind of project first, then the newest of the rest.
  const others = byNewest(allProjects).filter((p) => p.fields.slug !== slug).map(projectCard);
  const more = [...others.filter((p) => p.type === type), ...others.filter((p) => p.type !== type)].slice(0, 3);

  const schema = {
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${SITE_URL}${path}#project`,
        name: title,
        headline: title,
        url: `${SITE_URL}${path}`,
        description: projectDescription(project),
        ...(image ? { image } : {}),
        ...(year ? { dateCreated: String(year) } : {}),
        ...(client ? { sponsor: { '@type': 'Organization', name: client } } : {}),
        ...(tags?.length ? { keywords: tags.join(', ') } : {}),
        creator: { '@id': PERSON_ID },
        author: { '@id': PERSON_ID },
        dateModified: project.sys.updatedAt,
        locationCreated: { '@type': 'Place', address: { '@type': 'PostalAddress', addressCountry: 'LK' } },
      },
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: title, path },
      ]),
    ],
  };

  return (
    <article>
      <JsonLd data={schema} />
      <header className="page-head">
        <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link> / <Link href="/projects">Projects</Link></nav>
        <h1 className="d1 up max-w-[1050px]">{title}</h1>
        {lead && <p className="up up2 mt-6 max-w-2xl text-xl">{lead}</p>}
      </header>
      {image && (
        <div className="wide-pic zoom">
          <img src={image} alt={heroImage.fields.description || title} srcSet={imageSrcSet(heroImage, [640, 1080, 1600])} sizes="100vw" fetchPriority="high" {...imageSize(heroImage)} />
        </div>
      )}
      <dl className="facts">
        {(facts || [['Client', client], ['Year', year], ['Type', type]].filter(([, v]) => v).map(([k, v]) => [v, k])).map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-1">
            <dt>{label}</dt>
            <dd className={facts ? 'num' : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="paper band">
        <div className="reading">
          {facts && (client || year) && <p>{[client, year].filter(Boolean).join(', ')}</p>}
          {documentToReactComponents(detailedContent, richTextOptions(detailedContent))}
          {video && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}`}
              title={`${title}: video walkthrough`}
              loading="lazy"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
              className={`w-full rounded-lg bg-black ${video.portrait ? 'aspect-[9/16] max-w-[360px]' : 'aspect-video'}`}
            />
          )}
          {tags?.length > 0 && (
            <p className="card-tags">{mergedTags(tags).map((t) => <Link key={t.slug} href={`/projects/tag/${t.slug}`}>{t.name}</Link>)}</p>
          )}
        </div>
      </div>
      {gallery?.length > 0 && (
        <section className="band">
          <h2 className="d2 rise mb-9">Photos</h2>
          <div className="gallery">
            {gallery.filter((a) => a?.fields?.file).map((asset, i) =>
              asset.fields.file.contentType?.startsWith('video/') ? (
                <video key={asset.sys.id} src={assetUrl(asset)} title={describeAsset(asset, title, i)} controls playsInline preload="metadata" />
              ) : (
                <a key={asset.sys.id} href={imageUrl(asset, 2000)} target="_blank" rel="noopener noreferrer" className="zoom block overflow-hidden rounded-lg">
                  <img src={imageUrl(asset, 1000)} srcSet={imageSrcSet(asset, [400, 700, 1000])} sizes="(max-width: 760px) 90vw, 400px" alt={describeAsset(asset, title, i)} loading="lazy" {...imageSize(asset, 1000)} />
                </a>
              )
            )}
          </div>
        </section>
      )}
      {(notes.length > 0 || solution) && (
        <section className="band band-panel split">
          <h2 className="d2 rise">What this job can teach you</h2>
          <div>
            {notes.map((n) => (
              <Link key={n.id} href={n.href} className="row row-note">
                <strong>{n.title}</strong>
                <span>{n.topic}, {n.minutes} min read</span>
              </Link>
            ))}
            {solution && (
              <Link href={`/solutions/${solution.slug}`} className="row row-note">
                <strong>{solution.name} in Sri Lanka</strong>
                <span>What a project like this includes</span>
              </Link>
            )}
          </div>
        </section>
      )}
      {more.length > 0 && (
        <section className="band">
          <div className="band-head">
            <h2 className="d2">More projects</h2>
            <Link href="/projects" className="cta-line">See all projects</Link>
          </div>
          <ProjectGrid projects={more} headingLevel="h3" showTags={false} />
        </section>
      )}
    </article>
  );
}
