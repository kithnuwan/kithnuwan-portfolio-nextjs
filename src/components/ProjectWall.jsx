import Link from 'next/link';
import { PROJECT_TYPES, projectType, typeHash } from '@/lib/catalog';

// Homepage wall: twelve large photos, then the full list by type.
export default function ProjectWall({ screens, projects }) {
  const count = (type) => projects.filter((p) => projectType(p.fields) === type).length;
  return (
    <>
      <div className="wall">
        {screens.map((s) => (
          <Link key={s.slug} href={s.href} className="wall-item rise">
            <span className="wall-pic">
              <img src={s.photo} srcSet={`${s.thumb} 720w, ${s.photo} 1440w`} sizes="(max-width: 760px) 92vw, 45vw" alt="" loading="lazy" style={{ objectPosition: s.focus }} />
            </span>
            <h3>{s.name}</h3>
            <span className="wall-meta">{[s.type, s.year].filter(Boolean).join(', ')}</span>
          </Link>
        ))}
      </div>
      <nav className="wall-types" aria-label="Projects by type">
        <Link href="/projects">All projects <sup>{projects.length}</sup></Link>
        {PROJECT_TYPES.filter(count).map((type) => (
          <Link key={type} href={`/projects#${typeHash(type)}`}>{type} <sup>{count(type)}</sup></Link>
        ))}
      </nav>
    </>
  );
}
