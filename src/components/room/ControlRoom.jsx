'use client';

import { useEffect, useRef, useState } from 'react';
import RoomStage from '@/components/room/RoomStage';

const canRender3d = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

// Landing view: a plain photo grid that works everywhere, with the 3D room behind a button.
export default function ControlRoom({ screens }) {
  const [inside, setInside] = useState(false);
  const [notice, setNotice] = useState('');
  const enterRef = useRef(null);

  // The phone's back button leaves the room rather than the page.
  useEffect(() => {
    if (!inside) return undefined;
    window.history.pushState(null, '', '#inside');
    const leave = () => setInside(false);
    window.addEventListener('popstate', leave);
    return () => {
      window.removeEventListener('popstate', leave);
      enterRef.current?.focus({ preventScroll: true });
    };
  }, [inside]);

  const enter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setNotice('Your device is set to reduce motion, so the projects are shown as photos below.');
    } else if (!canRender3d()) {
      setNotice('This browser cannot show the 3D room, so the projects are shown as photos below.');
    } else {
      setNotice('');
      setInside(true);
    }
  };

  return (
    <main>
      <header className="page-head band-head !mb-0">
        <div>
          <h1 className="d1 up">The control room</h1>
          <p className="up up2 mt-5 max-w-xl text-xl">Six AV and broadcast projects, each on its own screen. Walk past them, or pick one below.</p>
        </div>
        <button ref={enterRef} type="button" className="cta up up3" onClick={enter}>Enter the control room</button>
        <p role="status" className="w-full !max-w-none">{notice}</p>
      </header>
      <section className="px-[var(--pad)] pb-[var(--band)]">
        <div className="room-grid">
          {screens.map((s) => (
            <article key={s.slug} className="card">
              <a href={s.href} className="card-pic zoom" tabIndex={-1} aria-hidden="true">
                <img src={s.photo} srcSet={`${s.thumb} 720w, ${s.photo} 1440w`} sizes="(max-width: 760px) 90vw, 45vw" alt={s.name} loading="lazy" />
              </a>
              <h2><a href={s.href}>{s.name}</a></h2>
              <p className="card-meta">{s.what}</p>
            </article>
          ))}
        </div>
      </section>
      {inside && (
        <RoomStage
          screens={screens}
          onExit={() => window.history.back()}
          onFail={() => { setNotice('The 3D room could not load, so the projects are shown as photos below.'); window.history.back(); }}
        />
      )}
    </main>
  );
}
