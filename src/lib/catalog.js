// Plain-language groupings used by the project and article filters, worked out from the
// Contentful entries so new ones are sorted without extra CMS fields.
import { mergedTags } from '@/lib/tags';
import { imageSrcSet, richTextToPlain, slugPath, imageUrl, toDescription } from '@/lib/seo';

const CARD_WIDTHS = [400, 600, 800];
export const CARD_SIZES = '(max-width: 760px) 90vw, 400px';

export const PROJECT_TYPES = ['Meeting rooms', 'Broadcast', 'Halls and classrooms', 'Video walls', 'Courts'];

// "Meeting rooms" is opened directly with /projects#meeting-rooms.
export const typeHash = (type) => type.toLowerCase().replace(/ /g, '-');

export function projectType({ title = '', tags }) {
  const has = (t) => (tags || []).some((x) => x.trim().toLowerCase() === t);
  if (has('broadcast')) return 'Broadcast';
  if (/\bcourt/i.test(title)) return 'Courts';
  if (/video wall|led wall|projection|digital product/i.test(title)) return 'Video walls';
  if (/auditorium|lecture|classroom|\bhall\b/i.test(title)) return 'Halls and classrooms';
  if (has('meeting rooms') || /meeting|boardroom|conference/i.test(title)) return 'Meeting rooms';
  return 'Halls and classrooms';
}

// "2019 & 2022" and "2023-2024" sort by their latest year; undated projects go last.
const lastYear = (year) => Math.max(0, ...(String(year || '').match(/\d{4}/g) || []).map(Number));

export const byNewest = (projects) =>
  [...projects].sort((a, b) => lastYear(b.fields.year) - lastYear(a.fields.year));

// The few fields the client-side project lists need.
export const projectCard = (p) => ({
  id: p.sys.id,
  href: slugPath('/projects', p.fields.slug),
  title: p.fields.title,
  client: p.fields.client || '',
  year: p.fields.year ? String(p.fields.year) : '',
  summary: toDescription(p.fields.summary || '', 140),
  tags: mergedTags(p.fields.tags),
  keywords: (p.fields.tags || []).join(' '),
  type: projectType(p.fields),
  image: imageUrl(p.fields.heroImage, 800) || null,
  srcSet: imageSrcSet(p.fields.heroImage, CARD_WIDTHS),
});

export const TOPICS = ['Audio', 'Video', 'Meeting rooms', 'Planning', 'Case studies'];

// First match wins, tested against the title and tags of an article.
const TOPIC_RULES = [
  ['Case studies', /case study|cope|childfriendly/i],
  ['Planning', /tender|procurement|av design|integrator/i],
  ['Audio', /voice lift|public address|echo|\baec\b|loudspeaker/i],
  ['Video', /edid|hdbaset|\bndi\b|\bsdi\b|control systems|av over ip|video wall/i],
  ['Meeting rooms', /meeting|boardroom|teams|zoom/i],
];

export function postTopic({ title = '', tags }) {
  const text = [title, ...(tags || [])].join(' ');
  return (TOPIC_RULES.find(([, rule]) => rule.test(text)) || ['Planning'])[0];
}

export function readMinutes(doc) {
  const words = richTextToPlain(doc).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const noteCard = (p) => ({
  id: p.sys.id,
  href: slugPath('/blog', p.fields.slug),
  title: p.fields.title,
  topic: postTopic(p.fields),
  date: p.fields.publishDate || null,
  minutes: readMinutes(p.fields.contentText),
  summary: toDescription(
    p.fields.summary || p.fields.excerpt || richTextToPlain(p.fields.contentText, { bodyOnly: true }),
    170
  ),
  tags: p.fields.tags || [],
  image: imageUrl(p.fields.heroImage, 800) || null,
  srcSet: imageSrcSet(p.fields.heroImage, CARD_WIDTHS),
});
