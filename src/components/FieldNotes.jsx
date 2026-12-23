'use client';

import { useState } from 'react';
import Link from 'next/link';
import FilterChips from '@/components/FilterChips';
import { CARD_SIZES, TOPICS } from '@/lib/catalog';

const FIRST = 6;

// Searchable article list. "rows" is the compact homepage version, "cards" the full index.
export default function FieldNotes({ notes, layout = 'rows' }) {
  const [topic, setTopic] = useState('All');
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const q = query.trim().toLowerCase();
  const hits = notes.filter((n) => (topic === 'All' || n.topic === topic)
    && (!q || [n.title, n.topic, n.summary, ...n.tags].join(' ').toLowerCase().includes(q)));
  const cards = layout === 'cards';
  const shown = cards || all ? hits : hits.slice(0, FIRST);
  const meta = (n) => `${n.topic}, ${n.minutes} min read`;

  return (
    <div className="grid gap-5 content-start">
      <label className="grid gap-2 font-semibold max-w-xl">
        Search {notes.length} articles
        <input type="search" className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try microphone, tender or Teams" />
      </label>
      <FilterChips label="Filter articles" options={TOPICS} value={topic} onChange={setTopic} />
      <div className={cards ? 'cards mt-6' : ''}>
        {shown.map((n, i) => (cards ? (
          <article key={topic + n.id} className="card show">
            {n.image && (
              <Link href={n.href} className="card-pic zoom" tabIndex={-1} aria-hidden="true">
                <img src={n.image} srcSet={n.srcSet} sizes={CARD_SIZES} alt={n.title} loading="lazy" />
              </Link>
            )}
            <h2><Link href={n.href}>{n.title}</Link></h2>
            <p className="card-meta">{meta(n)}</p>
            <p className="mt-2 text-[var(--text-secondary)]">{n.summary}</p>
          </article>
        ) : (
          <Link key={topic + n.id} href={n.href} className="row row-note show" style={{ animationDelay: `${(i % FIRST) * 0.04}s` }}>
            <strong>{n.title}</strong>
            <span>{meta(n)}</span>
          </Link>
        )))}
      </div>
      {hits.length === 0 && (
        <p>No article matches yet. <a href="#contact" className="underline">Send me the question</a> and I may write one.</p>
      )}
      {!cards && hits.length > FIRST && (
        <button type="button" className="cta-line justify-self-start" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${hits.length} articles`}
        </button>
      )}
    </div>
  );
}
