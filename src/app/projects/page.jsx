export const dynamic = 'force-dynamic';

import { permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import ProjectBrowser from '@/components/ProjectBrowser';
import { byNewest, projectCard } from '@/lib/catalog';
import { getAllProjects } from '@/lib/contentful';
import { SITE_URL, JsonLd, breadcrumbJsonLd, slugPath } from '@/lib/seo';
import { collectTags, tagPath } from '@/lib/tags';

const DESCRIPTION = 'AV, broadcast and unified communications projects across Sri Lanka: Parliament broadcast systems, Teams Rooms, boardrooms, auditoriums, OB vans and classrooms.';

export const metadata = {
  title: 'Projects — AV & Broadcast Systems Portfolio',
  description: DESCRIPTION,
  alternates: { canonical: '/projects' },
  openGraph: {
    siteName: 'Kithnuwan Silva',
    type: 'website',
    url: `${SITE_URL}/projects`,
    title: 'Projects — AV & Broadcast Systems Portfolio | Kithnuwan Silva',
    description: DESCRIPTION,
    images: [{ url: '/assets/images/og-default.jpg', width: 1200, height: 630, alt: 'Kithnuwan Silva' }],
  },
};

export default async function AllProjectsPage({ searchParams }) {
  // Old filter links (/projects?tag=Meeting+Rooms) now live at /projects/tag/meeting-rooms.
  if (searchParams?.tag) permanentRedirect(tagPath(searchParams.tag));

  const projects = await getAllProjects();
  const schema = {
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/projects#page`,
        name: 'Projects',
        url: `${SITE_URL}/projects`,
        description: DESCRIPTION,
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
      breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <header className="page-head">
        <h1 className="d1 up">Projects</h1>
        <p className="up up2 mt-5 max-w-2xl text-xl">{DESCRIPTION}</p>
      </header>
      <section className="px-[var(--pad)] pb-[var(--band)]">
        <ProjectBrowser projects={byNewest(projects).map(projectCard)} />
      </section>
      <section className="band band-panel">
        <h2 className="d3 mb-6">Browse by tag</h2>
        <div className="chips">
          {collectTags(projects).map((t) => <Link key={t.slug} href={`/projects/tag/${t.slug}`} className="chip">{t.name}</Link>)}
        </div>
      </section>
    </>
  );
}
