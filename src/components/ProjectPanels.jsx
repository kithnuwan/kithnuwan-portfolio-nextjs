'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FEATURED } from '@/lib/featured';

// Photo panels that widen on hover, tap or keyboard focus.
export default function ProjectPanels() {
  const [open, setOpen] = useState(0);
  return (
    <div className="panels">
      {FEATURED.map((p, i) => (
        <article key={p.slug} className="panel" data-on={i === open} onMouseEnter={() => setOpen(i)}>
          <img src={p.image} alt={p.name} loading="lazy" />
          <div className="panel-shade" aria-hidden="true" />
          <button type="button" className="panel-tab" aria-expanded={i === open} aria-label={`Show ${p.name}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>
            <span>{p.short}</span>
          </button>
          <div className="panel-body">
            <h3 className="d3">{p.name}</h3>
            <p className="mt-2.5">{p.what}</p>
            <p className="mt-2 text-[15px] text-[var(--text-secondary)]">{p.kit}</p>
            <Link href={`/projects/${p.slug}`} className="cta mt-4">Open case study</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
