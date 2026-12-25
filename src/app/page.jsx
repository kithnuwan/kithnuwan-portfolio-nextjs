import FAQ from '@/components/FAQ';
import FieldNotes from '@/components/FieldNotes';
import ProjectPanels from '@/components/ProjectPanels';
import ProjectRows from '@/components/ProjectRows';
import VoiceLiftDemo from '@/components/VoiceLiftDemo';
import { byNewest, noteCard, projectCard } from '@/lib/catalog';
import { getAllPosts, getAllProjects } from '@/lib/contentful';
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

  return (
    <main>
      <section className="hero">
        <img className="hero-bg" src="/assets/images/home/switcher.webp" alt="" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-text">
          <p className="up mb-3.5 text-xl font-semibold text-[#ff9a82]">AV and broadcast systems, Sri Lanka</p>
          <h1 className="up up2">Kithnuwan Silva</h1>
          <p className="up up3 mt-6 max-w-[460px] text-xl">
            I design, install and program the systems behind meetings, broadcasts and events. Then I write down how they work.
          </p>
          <div className="up up3 mt-8 flex flex-wrap gap-3.5">
            <a href="#projects" className="cta">Explore projects</a>
            <a href="#knowledge" className="cta-line">Read field notes</a>
          </div>
        </div>
        <img className="hero-pic side" src="/assets/images/home/portrait.webp" alt="Kithnuwan Silva" fetchPriority="high" />
      </section>

      <section id="projects" className="band relative z-[3] bg-[var(--bg-primary)]">
        <div className="band-head rise">
          <h2 className="d2">Projects</h2>
          <p>Open a project to see the room, the equipment and what it taught me.</p>
        </div>
        <ProjectPanels />
        <ProjectRows projects={byNewest(projects).map(projectCard)} />
      </section>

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

      <section id="about" className="band band-panel split">
        <h2 className="d2 rise">20+ years making AV and broadcast systems work</h2>
        <div className="grid gap-5 rise">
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
