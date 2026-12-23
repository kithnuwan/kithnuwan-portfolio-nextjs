import Link from 'next/link';
import { CARD_SIZES } from '@/lib/catalog';

// Project cards. Takes the output of projectCard(). Cards past the limit stay in the HTML, hidden, so search engines still find the links. Tags link to their tag page.
export default function ProjectGrid({ projects, headingLevel: Heading = 'h2', showTags = true, limit = Infinity }) {
  return (
    <div className="cards">
      {projects.map((p, i) => (
        <article key={p.id} className="card show" hidden={i >= limit}>
          {p.image && (
            <Link href={p.href} className="card-pic zoom" tabIndex={-1} aria-hidden="true">
              <img src={p.image} srcSet={p.srcSet} sizes={CARD_SIZES} alt={p.title} loading="lazy" />
            </Link>
          )}
          <Heading><Link href={p.href}>{p.title}</Link></Heading>
          <p className="card-meta">{[p.type, p.year].filter(Boolean).join(', ')}</p>
          {showTags && p.summary && <p className="mt-2 text-[var(--text-secondary)]">{p.summary}</p>}
          {showTags && p.tags.length > 0 && (
            <p className="card-tags">{p.tags.map((t) => <Link key={t.slug} href={`/projects/tag/${t.slug}`}>{t.name}</Link>)}</p>
          )}
        </article>
      ))}
    </div>
  );
}
