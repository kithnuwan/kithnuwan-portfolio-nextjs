import Link from 'next/link';
import { tagPath } from '@/lib/tags';

// Project cards. Takes the output of projectCard(). Tags link to their tag page.
export default function ProjectGrid({ projects, headingLevel: Heading = 'h2', showTags = true }) {
  return (
    <div className="cards">
      {projects.map((p) => (
        <article key={p.id} className="card show">
          {p.image && (
            <Link href={p.href} className="card-pic zoom" tabIndex={-1} aria-hidden="true">
              <img src={p.image} alt={p.title} loading="lazy" />
            </Link>
          )}
          <Heading><Link href={p.href}>{p.title}</Link></Heading>
          <p className="card-meta">{[p.type, p.year].filter(Boolean).join(', ')}</p>
          {showTags && p.summary && <p className="mt-2 text-[var(--text-secondary)]">{p.summary}</p>}
          {showTags && p.tags.length > 0 && (
            <p className="card-tags">{p.tags.map((t) => <Link key={t} href={tagPath(t)}>{t}</Link>)}</p>
          )}
        </article>
      ))}
    </div>
  );
}
