'use client';

import { useEffect, useState } from 'react';
import FilterChips from '@/components/FilterChips';
import ProjectGrid from '@/components/ProjectGrid';
import { PROJECT_TYPES, typeHash } from '@/lib/catalog';

const PAGE = 12;
const matches = (p, q) => [p.title, p.client, p.summary, p.type, p.year, p.keywords].join(' ').toLowerCase().includes(q);

export default function ProjectBrowser({ projects }) {
  const [type, setType] = useState('All');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    const fromLink = PROJECT_TYPES.find((t) => `#${typeHash(t)}` === window.location.hash);
    if (fromLink) setType(fromLink);
  }, []);
  const narrow = (set) => (value) => { set(value); setLimit(PAGE); };
  const q = query.trim().toLowerCase();
  const shown = projects.filter((p) => (type === 'All' || p.type === type) && (!q || matches(p, q)));
  return (
    <>
      <div className="grid gap-5 mb-10">
        <label className="grid gap-2 font-semibold max-w-xl">
          Search {projects.length} projects
          <input type="search" className="search" value={query} onChange={(e) => narrow(setQuery)(e.target.value)} placeholder="Try a client, a room or a year" />
        </label>
        <FilterChips label="Filter projects" options={PROJECT_TYPES} value={type} onChange={narrow(setType)} />
        <p aria-live="polite" className="text-[var(--text-secondary)]">{shown.length} {shown.length === 1 ? 'project' : 'projects'}</p>
      </div>
      {shown.length > 0 ? <ProjectGrid key={type} projects={shown} limit={limit} /> : <p>No project matches. Try a shorter word or choose All.</p>}
      {shown.length > limit && (
        <button type="button" className="cta-line mt-12" onClick={() => setLimit(limit + PAGE)}>
          Show {Math.min(PAGE, shown.length - limit)} more projects
        </button>
      )}
    </>
  );
}
