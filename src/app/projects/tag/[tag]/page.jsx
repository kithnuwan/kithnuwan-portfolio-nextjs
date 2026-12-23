export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import ProjectGrid from '@/components/ProjectGrid';
import { byNewest, projectCard } from '@/lib/catalog';
import { getAllProjects } from '@/lib/contentful';
import { SITE_URL, JsonLd, breadcrumbJsonLd, pageTitle, slugPath } from '@/lib/seo';
import { collectTags, projectsWithTag, tagPath, tagSlug } from '@/lib/tags';
import { solutionForTags } from '@/lib/solutions';

async function loadTag(slug) {
  const projects = await getAllProjects();
  const tag = collectTags(projects).find((t) => t.slug === slug);
  return tag ? { tag, projects: projectsWithTag(projects, slug) } : null;
}

const describe = (name, count) =>
  `${count} ${name} project${count === 1 ? '' : 's'} designed and delivered across Sri Lanka by AV & broadcast consultant Kithnuwan Silva.`;

export async function generateMetadata({ params }) {
  const data = await loadTag(params.tag);
  if (!data) return { title: 'Tag not found', robots: { index: false } };
  const { tag, projects } = data;
  const path = `/projects/tag/${tag.slug}`;
  return {
    title: pageTitle(`${tag.name} Projects in Sri Lanka`),
    description: describe(tag.name, projects.length),
    alternates: { canonical: path },
    openGraph: {
      siteName: 'Kithnuwan Silva',
      type: 'website',
      url: `${SITE_URL}${path}`,
      title: `${tag.name} Projects in Sri Lanka | Kithnuwan Silva`,
      description: describe(tag.name, projects.length),
      images: [{ url: '/assets/images/og-default.jpg', width: 1200, height: 630, alt: 'Kithnuwan Silva' }],
    },
  };
}

export default async function TagPage({ params }) {
  // Tags merged into a broader one keep their old links working.
  if (tagSlug(params.tag) !== params.tag) permanentRedirect(tagPath(params.tag));
  const data = await loadTag(params.tag);
  if (!data) notFound();
  const { tag, projects } = data;
  const path = `/projects/tag/${tag.slug}`;
  const solution = solutionForTags([tag.name]);

  const schema = {
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}${path}#page`,
        name: `${tag.name} projects`,
        url: `${SITE_URL}${path}`,
        description: describe(tag.name, projects.length),
        author: { '@id': `${SITE_URL}/#person` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: projects.length,
          itemListElement: projects.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.fields.title,
            url: `${SITE_URL}${slugPath('/projects', p.fields.slug)}`,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: tag.name, path },
      ]),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <header className="page-head">
        <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link> / <Link href="/projects">Projects</Link></nav>
        <h1 className="d1 up">{tag.name} projects</h1>
        <p className="up up2 mt-5 max-w-2xl text-xl">
          {describe(tag.name, projects.length)}
          {solution && (
            <>
              {' '}See also{' '}
              <Link href={`/solutions/${solution.slug}`} className="underline underline-offset-4 hover:text-[var(--accent)]">{solution.name}</Link>.
            </>
          )}
        </p>
      </header>
      <section className="px-[var(--pad)] pb-[var(--band)]">
        <ProjectGrid projects={byNewest(projects).map(projectCard)} />
      </section>
    </>
  );
}
