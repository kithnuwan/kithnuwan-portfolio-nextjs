'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Opening from '@/components/room/Opening';
import RoomPanel from '@/components/room/RoomPanel';
import { FIRST, IN_MEETING, STUDIO_DOOR, STUDIO_VIEW, WAY_OUT as door, stopOf } from '@/lib/room';

// `spans` are the widths of the photos on the plain page, out of 12 columns.
const ROOMS = [
  { name: 'Meeting room', line: 'Seven boardrooms, halls and courts.', from: 0, to: IN_MEETING, first: FIRST, stops: [], spans: [5, 3, 4, 7, 5, 5, 7] },
  { name: 'Broadcast studio', line: 'Five studios, control rooms and live shows.', from: IN_MEETING, to: undefined, first: STUDIO_VIEW, stops: [STUDIO_DOOR, STUDIO_VIEW], spans: [7, 5, 4, 3, 5] },
];
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const findHash = () => {
  const { hash } = window.location;
  if (hash.length > 1) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
};
const smooth = (t) => t * t * (3 - 2 * t);

// The room needs WebGL, some height to stand in, and a visitor who has not asked for less motion or data.
const canWalk = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.innerHeight < 540 || navigator.connection?.saveData) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

const seenBefore = () => {
  try {
    const seen = sessionStorage.getItem('opening-seen');
    sessionStorage.setItem('opening-seen', '1');
    return !!seen;
  } catch {
    return false;
  }
};

// Homepage opening. In "walk" mode the section is tall, its stage sticks to the window and the
// scroll position moves the visitor: hero, about, the meeting room screens, a door, the broadcast
// studio screens, then out through a second door.
// In "flat" mode (also what the server renders) the same content is an ordinary page.
export default function ControlRoom({ screens, total, types }) {
  const [mode, setMode] = useState('flat');
  const [phase, setPhase] = useState('loading'); // loading, open, gone
  const [loaded, setLoaded] = useState(0);
  const [stop, setStop] = useState(0);
  const [panel, setPanel] = useState(null); // { index, rect }
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const veilRef = useRef(null);
  const sceneRef = useRef(null);
  const panelRef = useRef(null);
  const walking = mode === 'walk';

  const step = () => (sectionRef.current.offsetHeight - canvasRef.current.offsetHeight) / (door + 1);
  const topOf = (n) => sectionRef.current.offsetTop + n * step();
  const go = (n, behavior = 'smooth') => window.scrollTo({ top: topOf(Math.max(0, n)), behavior });

  // Scroll position to place in the room. Each stop holds still for a while before moving on.
  const follow = useCallback((instant) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const raw = Math.max(0, (window.scrollY - sectionRef.current.offsetTop) / step());
    const whole = Math.floor(raw);
    const at = whole + smooth(Math.min(1, Math.max(0, (raw - whole - 0.2) / 0.6)));
    const beyond = Math.min(1, Math.max(0, raw - door));
    veilRef.current.style.opacity = Math.min(1, Math.max(0, (beyond - 0.45) / 0.3));
    scene.show(raw < door + 1.9 && !panelRef.current);
    scene.walkTo(Math.min(door, at), beyond, instant === true);
    document.body.toggleAttribute('data-in-room', raw > FIRST - 0.5 && raw < door + 0.9);
  }, []);

  useBrowserLayoutEffect(() => {
    let live = true;
    let gone = 0;
    const root = document.documentElement;
    const open = () => {
      root.style.overflow = '';
      setPhase('open');
      gone = setTimeout(() => setPhase('gone'), 1500);
    };
    if (!canWalk()) {
      setPhase('gone');
      return undefined;
    }
    let untouched = true;
    const touched = () => { untouched = false; };
    ['wheel', 'touchmove', 'keydown'].forEach((e) => window.addEventListener(e, touched, { passive: true, once: true }));
    const least = seenBefore() ? 0 : 1700;
    // Someone returning to a place further down the page keeps it; otherwise hold still for the opening.
    if (window.scrollY < 10 && !window.location.hash) root.style.overflow = 'hidden';
    setMode('walk');

    let settled = 0;
    let allPhotos;
    const photos = new Promise((done) => { allPhotos = done; });
    const onPhoto = () => {
      if (!live) return;
      settled += 1;
      setLoaded(settled);
      if (settled === screens.length) allPhotos();
    };
    const started = performance.now();
    const build = import('@/components/room/scene').then(({ createRoom }) => createRoom({
      canvas: canvasRef.current,
      screens,
      onPhoto,
      onStop: setStop,
      onPick: (index, near) => (near ? openPanel.current(index) : go(stopOf(index))),
      onLost: () => { if (live) setMode('flat'); },
    }));
    Promise.race([build, wait(12000).then(() => { throw new Error('slow'); })])
      .then(async (scene) => {
        await Promise.race([photos, wait(3500)]);
        await wait(least - (performance.now() - started));
        if (!live) return;
        sceneRef.current = scene;
        if (untouched) findHash();
        follow(true);
        scene.enter();
        open();
      })
      .catch(() => {
        if (!live) return;
        setMode('flat');
        open();
      });
    build.then((scene) => { if (!live) scene.dispose(); }).catch(() => {});

    return () => {
      live = false;
      clearTimeout(gone);
      ['wheel', 'touchmove', 'keydown'].forEach((e) => window.removeEventListener(e, touched));
      root.style.overflow = '';
      document.body.removeAttribute('data-in-room');
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // The room is built once for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The page changes height with the mode, so a link such as /#contact has to be found again.
  useBrowserLayoutEffect(() => {
    if (!walking) return undefined;
    findHash();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    window.dispatchEvent(new Event('scroll'));
    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [walking, follow]);

  // ── Project panel. The phone's back button closes it. ──
  const openPanel = useRef(null);
  openPanel.current = (index) => {
    go(stopOf(index), 'instant');
    const rect = sceneRef.current?.screenRect(index);
    panelRef.current = { index };
    sceneRef.current?.show(false);
    window.history.pushState(null, '', '#project');
    setPanel({ index, rect });
  };
  useEffect(() => {
    if (!panel) return undefined;
    const closed = () => {
      const { index } = panelRef.current;
      panelRef.current = null;
      setPanel(null);
      // The browser puts back the old scroll position; stay with the project last looked at.
      requestAnimationFrame(() => { if (sectionRef.current) { go(stopOf(index), 'instant'); follow(true); } });
    };
    window.addEventListener('popstate', closed);
    return () => window.removeEventListener('popstate', closed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel]);
  useEffect(() => () => { panelRef.current = null; }, []);

  const contact = () => {
    panelRef.current = null;
    setPanel(null);
    window.history.replaceState(null, '', '#contact');
    setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' }), 50);
  };

  const current = screens.findIndex((_, i) => stopOf(i) === stop);
  const show = (n) => (walking ? stop === n : undefined);
  return (
    <>
      <Opening phase={phase} loaded={loaded} total={screens.length} />
      <section
        ref={sectionRef}
        className="walk"
        data-mode={mode}
        data-open={phase !== 'loading'}
        data-part={stop === 0 ? 'hero' : stop < FIRST ? 'about' : 'projects'}
        style={{ '--steps': door + 1 }}
      >
        {walking && <i id="about" className="walk-mark" style={{ '--n': 1 }} />}
        {walking && <i id="projects" className="walk-mark" style={{ '--n': FIRST }} />}
        <div className="walk-stage">
          <canvas ref={canvasRef} className="walk-canvas" aria-hidden="true" />
          <div className="walk-shade" aria-hidden="true" />

          <div className="me">
            <svg className="me-ring" viewBox="-420 -420 840 840" aria-hidden="true">
              <circle className="glow" r="366" />
              <circle r="408" />
              <circle r="318" />
              <circle r="300" />
              <circle className="ticks" r="382" pathLength="720" />
              <circle className="dial" r="366" pathLength="720" />
            </svg>
            <img className="me-splash" src="/assets/images/home/splash.webp" alt="" width="480" height="375" />
            <img
              className="me-photo"
              src="/assets/images/home/portrait.webp"
              srcSet="/assets/images/home/portrait-760.webp 760w, /assets/images/home/portrait.webp 1362w"
              sizes="(max-width: 760px) 100vw, 50vw"
              alt="Kithnuwan Silva"
              width="1362"
              height="1155"
              fetchPriority="high"
            />
          </div>
          <div className="me-hero" data-on={show(0)}>
            <h1>Kithnuwan Silva</h1>
            <p>I design, install and program the technology behind modern meeting rooms, broadcast environments and live events — turning complex AV requirements into seamless, reliable systems. From initial design and programming to commissioning and technical documentation, I make technology work as it should.</p>
            <a
              href="#projects"
              className="badge"
              aria-label="See my projects"
              onClick={(e) => { if (walking) { e.preventDefault(); go(FIRST); } }}
            >
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <defs><path id="badge-path" d="M80 80m-57 0a57 57 0 1 1 114 0a57 57 0 1 1 -114 0" /></defs>
                <text><textPath href="#badge-path" textLength="350">See my projects • See my projects • </textPath></text>
              </svg>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="me-about" id={walking ? undefined : 'about'} data-on={show(1)}>
            <h2>20+ years making AV and broadcast systems work</h2>
            <p>With a career spanning over two decades, I began my journey in 2003, specialising in the installation, configuration and programming of professional Audiovisual (AV) systems. Today, I lead system integration initiatives at Anscom Limited, Colombo, Sri Lanka, delivering innovative, reliable and technology-driven AV solutions.</p>
            <p>Recognised as one of Sri Lanka&apos;s leading Presales Engineers in Meeting Room and Collaboration Solutions, I have successfully contributed to securing more than 460 meeting room solutions over the past two years, demonstrating extensive expertise in solution design, technical consultancy, system integration and project delivery.</p>
          </div>
          <div className="me-about" data-on={show(2)}>
            <dl className="me-facts">
              <div><dt>years in AV</dt><dd>20+</dd></div>
              <div><dt>projects</dt><dd>300+</dd></div>
              <div><dt>rooms won with my team in two years</dt><dd>460+</dd></div>
            </dl>
            <p>My professional experience spans enterprise meeting rooms, video conferencing, broadcast technologies, AV over IP, control systems and integrated collaboration environments.</p>
            <p>Throughout my career, I have had the privilege of working with and delivering technology solutions for prestigious organisations, including the Parliament of Sri Lanka, UNICEF, Unilever, People&apos;s Bank, MAS Holdings and IWMI.</p>
            <p>My focus is on transforming complex technology requirements into practical, scalable and future-ready AV solutions that create meaningful value for organisations.</p>
          </div>

          <div className="walk-bar" id={walking ? undefined : 'projects'} data-on={walking ? stop >= FIRST : undefined}>
            <h2 className="wall-title">Projects</h2>
            {ROOMS.map((room) => (
              <div key={room.name} className="wall-room">
                <div className="wall-name" data-on={walking ? room.stops.includes(stop) : undefined}>
                  <h3>{room.name}</h3>
                  <p>{room.line}</p>
                </div>
                <ol className="wall">
                  {screens.slice(room.from, room.to).map((s, n) => {
                    const at = stopOf(room.from + n);
                    return (
                      <li key={s.slug} className="wall-item" data-on={show(at)} style={{ '--span': room.spans[n] }}>
                        <Link href={s.href} onFocus={(e) => { if (walking && stop !== at && e.target.matches(':focus-visible')) go(at, 'instant'); }}>
                          <span className="wall-pic">
                            <img src={s.photo} srcSet={`${s.thumb} 720w, ${s.photo} 1440w`} sizes="(max-width: 760px) 92vw, 45vw" alt="" loading="lazy" style={{ objectPosition: s.focus }} />
                          </span>
                          <h4>{s.name}</h4>
                        </Link>
                        <p>{s.what}</p>
                        <span className="wall-meta">{[s.type, s.year].filter(Boolean).join(', ')}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
            <div className="wall-more" data-on={show(door)}>
              <h3><Link href="/projects">{total > 0 ? `See all ${total} projects` : 'See all projects'}</Link></h3>
              <nav aria-label="Projects by type">
                {types.map((t) => <Link key={t.href} href={t.href}>{t.name} <sup>{t.count}</sup></Link>)}
              </nav>
            </div>
            {walking && (
              <div className="walk-actions">
                {current >= 0 && <button type="button" className="cta" onClick={() => openPanel.current(current)}>Look closer</button>}
                <button type="button" className="room-arrow" aria-label="Previous" onClick={() => go(stop - 1)}>↑</button>
                <button type="button" className="room-arrow" aria-label={stop === door ? 'Go on to field notes' : 'Next'} onClick={() => (stop === door ? document.getElementById('knowledge').scrollIntoView() : go(stop + 1))}>↓</button>
                <a href="#knowledge" className="walk-skip">Skip to field notes</a>
              </div>
            )}
            {walking && (
              <nav className="room-tabs" aria-label="Rooms">
                {ROOMS.map((room, n) => {
                  const here = n === 0 ? stop < STUDIO_DOOR : stop >= STUDIO_DOOR;
                  return (
                    <button key={room.name} type="button" aria-current={here ? 'true' : undefined} style={{ flexGrow: room.spans.length }} onClick={() => go(room.first)}>
                      {room.name}
                      <span aria-hidden="true">
                        {room.spans.map((_, k) => <i key={k} data-on={stopOf(room.from + k) <= stop} />)}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
          <div ref={veilRef} className="walk-veil" aria-hidden="true" />
        </div>
      </section>
      {panel && (
        <RoomPanel
          screens={screens}
          start={panel}
          rectOf={(i) => sceneRef.current?.screenRect(i)}
          onMove={(i) => { panelRef.current = { index: i }; go(stopOf(i), 'instant'); }}
          onContact={contact}
          onClose={() => window.history.back()}
        />
      )}
    </>
  );
}
