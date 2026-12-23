// Project tags as crawlable pages: /projects/tag/<tag-slug>.
// Tags that differ only in case or punctuation ("Broadcast" / "broadcast") share one slug.

// Narrow tags that held a single project, merged into a broader tag's page.
// Their old URLs redirect. Remove an entry once a tag has enough projects for its own page.
const MERGED = {
  'podcast-studio': 'Broadcast',
  'internet-radio': 'Broadcast',
  'live-streaming': 'Broadcast',
  'sri-lanka-radio-monitoring': 'Broadcast',
  'projection-mapping': 'Audio Visual',
  'av-innovation': 'Audio Visual',
  acoustics: 'Audio Visual',
};

const plainSlug = (tag) => tag.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const tagSlug = (tag) => plainSlug(MERGED[plainSlug(tag)] || tag);

export const tagPath = (tag) => `/projects/tag/${tagSlug(tag)}`;

// A project's tags after merging, without duplicates: [{ slug, name }].
export function mergedTags(tags) {
  const bySlug = new Map();
  (tags || []).forEach((t) => {
    const slug = tagSlug(t);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, MERGED[plainSlug(t)] || t.trim());
  });
  return [...bySlug.entries()].map(([slug, name]) => ({ slug, name }));
}

// Unique tags across projects, keeping the first spelling seen.
export const collectTags = (projects) =>
  mergedTags(projects.flatMap((p) => p.fields.tags || [])).sort((a, b) => a.name.localeCompare(b.name));

export const projectsWithTag = (projects, slug) =>
  projects.filter((p) => (p.fields.tags || []).some((t) => tagSlug(t) === slug));
