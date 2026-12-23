import { cache } from 'react';

// Shared Contentful access. cache() dedupes calls made by generateMetadata,
// the page and the layout during a single request.
async function getClient() {
  const space = process.env.NEXT_PUBLIC_CONTENTFUL_SPACE_ID;
  const accessToken = process.env.NEXT_PUBLIC_CONTENTFUL_ACCESS_TOKEN;
  if (!space || !accessToken) return null;
  const { createClient } = await import('contentful');
  return createClient({ space, accessToken });
}

// Company and brand names misspelt in some Contentful entries, corrected wherever they appear.
const NAME_FIXES = [[/\bHudly\b/g, 'Huddly'], [/\bMAS Intimate\b/g, 'MAS Intimates']];

function tidyNames(value, seen = new WeakSet()) {
  if (typeof value === 'string') return NAME_FIXES.reduce((s, [bad, good]) => s.replace(bad, good), value);
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value); // linked entries can point back at each other
  Object.keys(value).forEach((k) => { value[k] = tidyNames(value[k], seen); });
  return value;
}

async function entries(query) {
  try {
    const client = await getClient();
    if (!client) return [];
    const res = await client.getEntries(query);
    return tidyNames(res.items || []);
  } catch {
    return [];
  }
}

export const getAllProjects = cache(() => entries({ content_type: 'project', limit: 1000 }));

export const getAllPosts = cache(() =>
  entries({ content_type: 'myBlog', order: '-fields.publishDate', limit: 1000 })
);

export const getProjectBySlug = cache(async (slug) => {
  const items = await entries({ content_type: 'project', 'fields.slug': slug, limit: 1 });
  return items[0] || null;
});

export const getPostBySlug = cache(async (slug) => {
  const items = await entries({ content_type: 'myBlog', 'fields.slug': slug, limit: 1 });
  return items[0] || null;
});
