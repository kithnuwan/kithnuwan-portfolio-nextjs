import FAQ from '@/components/FAQ';
import FieldNotes from '@/components/FieldNotes';
import ProjectWall from '@/components/ProjectWall';
import VoiceLiftDemo from '@/components/VoiceLiftDemo';
import EnterRoom from '@/components/room/EnterRoom';
import { noteCard, projectType } from '@/lib/catalog';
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

  return (
    <main>
      <section className="hero">
        <picture>
          <source media="(max-width: 760px)" srcSet="/assets/images/room/still-phone.webp" />
          <img className="hero-room" src="/assets/images/room/still.webp" alt="" fetchPriority="high" />
        </picture>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-text">
          <h1 className="up">Kithnuwan Silva</h1>
          <div className="hero-foot up up2">
            <p>I design, install and program the systems behind meetings, broadcasts and events. Then I write down how they work.</p>
            <div className="flex flex-wrap gap-3.5">
              <EnterRoom screens={screens} />
              <a href="#projects" className="cta-line">See the projects</a>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="band paper">
        <div className="band-head rise">
          <h2 className="d1">Projects</h2>
          <p>Twelve from {projects.length || 'the full list'}. Open one to see what was built, the equipment and what it taught me.</p>
        </div>
        <ProjectWall screens={screens} projects={projects} />
      </section>

      <section id="knowledge" className="band">
        <div className="band-head rise">
          <h2 className="d2">Field notes</h2>
          <p>Plain answers from real installations, for people who buy, design or run AV systems.</p>
        </div>
        <div className="split items-start">
          <VoiceLiftDemo />
          <FieldNotes notes={posts.map(noteCard)} />
        </div>
      </section>

      <section id="about" className="about paper">
        <img className="about-pic" src="/assets/images/home/portrait.webp" alt="Kithnuwan Silva" width="446" height="953" loading="lazy" />
        <div className="about-text grid gap-5 rise">
          <h2 className="d2 mb-3">20+ years making AV and broadcast systems work</h2>
          <p className="text-[19px]">I started in 2003, installing and programming AV systems. Today I lead system integrations at Anscom Limited in Colombo.</p>
          <p>I have worked on 300+ projects, for clients including the Parliament of Sri Lanka, UNICEF, Unilever, People&apos;s Bank, MAS Holdings and IWMI.</p>
          <p>I hold a BSc (Hons) in Computer Networks and Security, and I am certified by Cisco (CCNA), Audinate (Dante Level 2), Biamp, Kramer, Yealink and Poly.</p>
          <ul>
            {CAREER.map(([when, role, org]) => (
              <li key={when} className="flex flex-wrap gap-x-6 py-3.5 border-t border-[var(--border)]">
                <span className="w-32 text-[var(--text-secondary)]">{when}</span>
                <span className="flex-1 basis-56"><strong className="block font-semibold">{role}</strong>{org}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQ />
    </main>
  );
}
