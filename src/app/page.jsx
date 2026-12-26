import Link from 'next/link';
import { ArrowRight, AudioLines, ChevronDown, MonitorSpeaker, Presentation, RadioTower } from 'lucide-react';
import Brands from '@/components/Brands';
import CountUp from '@/components/home/CountUp';
import Hero from '@/components/home/Hero';
import { noteCard } from '@/lib/catalog';
import { getAllPosts } from '@/lib/contentful';
import { CAPABILITIES, CAREER, CERTIFICATIONS, CLIENTS, LEAD_NOTE, PROCESS, SELECTED } from '@/lib/home';
import { DEFAULT_OG_IMAGE, HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from '@/lib/seo';

// Rendered per request like the project and article pages, so new Contentful entries show at once.
export const dynamic = 'force-dynamic';

export const metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    siteName: 'Kithnuwan Silva',
    type: 'profile',
    url: SITE_URL,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Kithnuwan Silva, AV Systems Architect' }],
  },
};

const ICONS = { meeting: Presentation, integration: MonitorSpeaker, audio: AudioLines, broadcast: RadioTower };
const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const NoteMeta = ({ note }) => (
  <p className="label">
    {note.topic} <i>/</i> {note.date && <><time dateTime={note.date}>{date(note.date)}</time> <i>/</i> </>}{note.minutes} min read
  </p>
);

export default async function Home() {
  const posts = await getAllPosts();
  const lead = posts.find((p) => p.fields.slug === LEAD_NOTE) || posts[0];
  const featured = lead && noteCard(lead);
  const notes = posts.filter((p) => p !== lead).slice(0, 5).map(noteCard);

  return (
    <main className="home">
      <Hero />

      <section className="impact" aria-label="Experience in numbers">
        <p><CountUp value={20} suffix="+" /><span>Years in AV systems</span></p>
        <p className="impact-mid">AV <i>•</i> Broadcast <i>•</i> Collaboration</p>
        <p><CountUp value={460} suffix="+" /><span>Meeting room solutions secured in the last two years</span></p>
      </section>

      <section id="projects" className="band">
        <div className="sec-head rise">
          <h2 className="d2">Engineered for <span className="whitespace-nowrap">real-world</span> performance</h2>
          <p>
            Every project starts with a challenge. My work brings together system design, technology selection, integration
            and programming to create solutions that perform reliably in real operating environments.
          </p>
        </div>
        <ul className="picks" tabIndex={0} aria-label="Selected projects">
          {SELECTED.map((p) => (
            <li key={p.title} className="pick rise">
              <img
                src={`/assets/images/room/${p.photo}.webp`}
                srcSet={`/assets/images/room/${p.photo}-720.webp 720w, /assets/images/room/${p.photo}.webp 1440w`}
                sizes="(max-width: 620px) 82vw, (max-width: 1180px) 48vw, 340px"
                alt={p.alt}
                loading="lazy"
                style={{ objectPosition: p.focus }}
              />
              <div className="pick-text">
                <h3><Link href={p.href}>{p.title}<ArrowRight aria-hidden="true" /></Link></h3>
                <div className="pick-copy"><p>{p.copy}</p></div>
                <p className="pick-clients">{p.clients.map(([name, href]) => <Link key={name} href={href}>{name}</Link>)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/projects" className="cta-line mt-10">View all projects</Link>
      </section>

      <section className="clients" aria-labelledby="clients-title">
        <div>
          <h2 id="clients-title" className="label">Selected clients &amp; project environments</h2>
          <p>Working across corporate, government, broadcast, education and development-sector environments.</p>
        </div>
        <ul>
          {CLIENTS.map(([name, href, logo, w, h, shown]) => (
            <li key={name}>
              <Link href={href}>
                {logo ? <img src={`/assets/logos/clients/${logo}.webp`} alt={name} width={w} height={h} style={{ height: shown }} /> : name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="expertise" className="band">
        <div className="sec-head rise">
          <h2 className="d2">Engineering across the AV ecosystem</h2>
          <p>
            From the first technical conversation to final commissioning, I work across the disciplines required to make
            complex AV environments function as one coherent system.
          </p>
        </div>
        <div className="caps">
          {CAPABILITIES.map((c) => {
            const Icon = ICONS[c.icon];
            return (
              <article key={c.title} className="cap">
                <Icon aria-hidden="true" />
                <h3>{c.title}</h3>
                <p>{c.copy}</p>
                <ul className="cap-tech">{c.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                <details>
                  <summary>Typical signal path<ChevronDown aria-hidden="true" /></summary>
                  <ol className="path">{c.path.map((step) => <li key={step}>{step}</li>)}</ol>
                  <Link href={c.more[1]}>{c.more[0]}<ArrowRight aria-hidden="true" /></Link>
                </details>
              </article>
            );
          })}
        </div>
      </section>

      <Brands />

      <section id="process" className="band band-panel">
        <div className="sec-head rise">
          <h2 className="d2">From requirements to reliable operation</h2>
          <p>
            Good integration is more than connecting equipment. It is a structured engineering process that aligns user
            needs, technical architecture, implementation and long-term operation.
          </p>
        </div>
        <ol className="steps">
          {PROCESS.map(([title, text], i) => (
            <li key={title} style={{ '--i': i }}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="about" className="band about">
        <div className="about-text">
          <p className="label">About Kithnuwan</p>
          <h2 className="d2">A career built around making technology work.</h2>
          <p>
            My career in professional AV began in 2003, working hands-on with the installation and programming of audiovisual
            systems. That practical foundation shaped the way I approach technology today: understand how a system needs to
            work, design it carefully, integrate it properly and make it straightforward for people to use.
          </p>
          <p>
            Over the years, my work has expanded across AV system integration, technical presales, solution design and project
            management. I have been involved in meeting room and collaboration environments, broadcast systems, AV over IP,
            video conferencing, control systems, audio DSP and specialist institutional installations.
          </p>
          <p>
            Today, I work with Anscom Limited in Sri Lanka, leading and contributing to the design and integration of
            professional AV, broadcast and collaboration solutions. My role brings together technical consultation, system
            architecture, product and platform selection, programming coordination, project delivery and documentation.
          </p>
          <p>
            I believe a successful AV system should do more than meet a specification. It should solve the right problem, work
            consistently, be intuitive for its users and remain supportable throughout its lifecycle.
          </p>
          <p className="about-close">My focus is simple: engineer systems that work in the real world.</p>
        </div>
        <div className="about-side">
          <figure>
            <img src="/assets/images/home/parliament-switcher.webp" width={1200} height={800} alt="Production switcher in the broadcast control room at the Parliament of Sri Lanka" loading="lazy" />
            <figcaption>
              Parliament of Sri Lanka, one of the control rooms I have worked on.{' '}
              <Link href="/projects/parliament-main-chamber-broadcast">See the project</Link>
            </figcaption>
          </figure>
          <h3 className="label">Career</h3>
          <ol className="career">
            {CAREER.map(([when, role, org]) => <li key={when}><span>{when}</span><strong>{role}</strong>{org}</li>)}
          </ol>
        </div>
      </section>

      <section id="qualifications" className="band quals">
        <div>
          <h2 className="d2">Technical knowledge. Practical experience.</h2>
          <p>
            Continuous learning across AV networking, audio DSP, control systems, video conferencing and broadcast technologies
            supports a practical, multidisciplinary approach to system integration.
          </p>
        </div>
        <dl>
          <div className="degree"><dt>BSc (Hons) in Computer Networks and Security</dt><dd>Education</dd></div>
          {CERTIFICATIONS.map(([name, field]) => <div key={name}><dt>{name}</dt><dd>{field}</dd></div>)}
        </dl>
      </section>

      {featured && (
        <section id="insights" className="band">
          <p className="label mb-4">Field notes</p>
          <div className="sec-head rise">
            <h2 className="d2">Technical thinking, shared.</h2>
            <p>
              Practical notes from the world of AV engineering, broadcast, collaboration and system integration. I share
              technical observations, design considerations and lessons that can help teams make better technology decisions.
            </p>
          </div>
          <div className="notes">
            <article className="note-lead">
              {featured.image && (
                <Link href={featured.href} className="zoom" tabIndex={-1} aria-hidden="true">
                  <img src={featured.image} srcSet={featured.srcSet} sizes="(max-width: 860px) 90vw, 640px" alt="" loading="lazy" />
                </Link>
              )}
              <NoteMeta note={featured} />
              <h3><Link href={featured.href}>{featured.title}</Link></h3>
              <p>{featured.summary}</p>
            </article>
            <div>
              {notes.map((n) => (
                <article key={n.id} className="note">
                  <NoteMeta note={n} />
                  <h3><Link href={n.href}>{n.title}</Link></h3>
                </article>
              ))}
              <Link href="/blog" className="cta-line mt-8">Explore all insights</Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
