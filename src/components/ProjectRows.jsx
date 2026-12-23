'use client';

import { useState } from 'react';
import Link from 'next/link';
import FilterChips from '@/components/FilterChips';
import { PROJECT_TYPES } from '@/lib/catalog';

const MAX = 10;

// Homepage project list. Expects projects newest first.
export default function ProjectRows({ projects }) {
  const [type, setType] = useState('All');
  if (projects.length === 0) return <Link href="/projects" className="cta-line mt-10">See all projects</Link>;
  const shown = projects.filter((p) => type === 'All' || p.type === type).slice(0, MAX);
  return (
    <div className="mt-14">
      <FilterChips label="Filter projects" options={PROJECT_TYPES} value={type} onChange={setType} />
      <div className="mt-5">
        {shown.map((p, i) => (
          <Link key={type + p.id} href={p.href} className="row row-project show" style={{ animationDelay: `${i * 0.04}s` }}>
            <strong>{p.title}</strong>
            <span className="row-type">{p.type}</span>
            <span className="row-year">{p.year}</span>
          </Link>
        ))}
      </div>
      <Link href="/projects" className="cta-line mt-8">See all {projects.length} projects</Link>
    </div>
  );
}
