import Brands from '@/components/Brands';
import FAQ from '@/components/FAQ';
import FieldNotes from '@/components/FieldNotes';
import VoiceLiftDemo from '@/components/VoiceLiftDemo';
import ControlRoom from '@/components/room/ControlRoom';
import { noteCard, PROJECT_TYPES, projectType, typeHash } from '@/lib/catalog';
import { getAllPosts, getAllProjects } from '@/lib/contentful';
import { SCREENS } from '@/lib/room';
import { SITE_URL } from '@/lib/seo';

// Rendered per request like the project and article pages, so new Contentful entries show at once.
export const dynamic = 'force-dynamic';

export const metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    siteName: 'Kithnuwan Silva',
    type: 'profile',
    url: SITE_URL,
    title: 'AV, Meeting Room & Broadcast Solutions in Sri Lanka | Kithnuwan Silva',
    description: 'Senior AV & Broadcast Systems Consultant — 20+ Years | 300+ Projects | Sri Lanka',
    images: [{ url: '/assets/images/og-default.jpg', width: 1200, height: 630, alt: 'Kithnuwan Silva — Senior AV & Broadcast Systems Consultant' }],
  },
};

const CAREER = [
  ['2022 to now', 'Head of System Integrations', 'Anscom Limited'],
  ['2009 to 2022', 'Senior Manager, IT and Broadcast', 'Swedish Trading Audio Visual'],
  ['2003 to 2009', 'Technical Executive', 'Swedish Trading Audio Visual'],
];

export default async function Home() {
  const [projects, posts] = await Promise.all([getAllProjects(), getAllPosts()]);
  const screens = SCREENS.map((s) => {
    const fields = projects.find((p) => p.fields.slug === s.slug)?.fields;
    const year = fields?.year ? String(fields.year) : '';
    const type = fields ? projectType(fields) : '';
    const facts = [['Client', fields?.client], ['Year', year], ['Type', type], ['Equipment', s.kit]].filter(([, value]) => value);
    return { ...s, year, type, facts };
  });

  const types = PROJECT_TYPES.map((name) => ({
    name,
    href: `/projects#${typeHash(name)}`,
    count: projects.filter((p) => projectType(p.fields) === name).length,
  })).filter((t) => t.count);

  return (
    <main>
      <ControlRoom screens={screens} total={projects.length} types={types} />

      <section id="knowledge" className="band paper">
        <div className="band-head rise">
          <h2 className="d2">Field notes</h2>
          <p>Plain answers from real installations, for people who buy, design or run AV systems.</p>
        </div>
        <div className="split items-start">
          <VoiceLiftDemo />
          <FieldNotes notes={posts.map(noteCard)} />
        </div>
      </section>

      <Brands />

      <section className="band !pb-0">
        <h2 className="d2 rise mb-9">Career</h2>
        <ul className="career rise">
          {CAREER.map(([when, role, org]) => (
            <li key={when}><span>{when}</span><strong>{role}</strong>{org}</li>
          ))}
        </ul>
        <p className="mt-9 max-w-2xl rise">I hold a BSc (Hons) in Computer Networks and Security, and I am certified by Cisco (CCNA), Audinate (Dante Level 2), Biamp, Kramer, Yealink and Poly.</p>
      </section>

      <FAQ />
    </main>
  );
}
