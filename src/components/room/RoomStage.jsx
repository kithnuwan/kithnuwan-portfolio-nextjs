'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import RoomPanel from '@/components/room/RoomPanel';

// Full-screen room: a canvas for the 3D scene, with real buttons and text on top.
// Stop 0 is the entrance, 1..n are the screens and the last stop is the door to room 2.
export default function RoomStage({ screens, onExit, onContact, onFail }) {
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [stop, setStop] = useState(0);
  const [panel, setPanel] = useState(null); // { index, rect }
  const door = screens.length + 1;
  const project = screens[stop - 1];

  const open = (index) => {
    const rect = sceneRef.current?.screenRect(index);
    sceneRef.current?.pause(true);
    setPanel({ index, rect });
  };
  const handlers = useRef({});
  handlers.current = { open, onFail };

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    let cancelled = false;
    import('@/components/room/scene')
      .then(({ createRoom }) => createRoom({
        canvas: canvasRef.current,
        screens,
        onStop: setStop,
        onPick: (index) => handlers.current.open(index),
        onLost: () => handlers.current.onFail(),
      }))
      .then((scene) => {
        if (cancelled) { scene.dispose(); return; }
        sceneRef.current = scene;
        setReady(true);
        scene.enter();
      })
      .catch(() => { if (!cancelled) handlers.current.onFail(); });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      document.documentElement.style.overflow = '';
    };
  }, [screens]);

  const go = (n) => sceneRef.current?.goTo(Math.min(door, Math.max(0, n)));

  const onKeyDown = (e) => {
    if (panel) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(stop + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(stop - 1);
    else return;
    e.preventDefault();
  };

  const closePanel = () => {
    sceneRef.current?.pause(false);
    setPanel(null);
  };

  return (
    <dialog
      ref={dialogRef}
      className="room"
      aria-label="The control room"
      onKeyDown={onKeyDown}
      onCancel={(e) => { if (e.target === dialogRef.current) { e.preventDefault(); onExit(); } }}
    >
      <canvas ref={canvasRef} className="room-canvas" data-ready={ready} aria-hidden="true" />
      {!ready && <p className="room-loading" role="status">Switching the lights on</p>}
      <div className="room-top">
        <strong className="site-name">The control room</strong>
        <button type="button" className="cta-line" onClick={onExit}>Leave</button>
      </div>
      <div className="room-hud" data-ready={ready}>
        <div className="room-caption" aria-live="polite">
          {stop === 0 && <><h2 className="d3">Welcome in</h2><p>Scroll, swipe or use the arrows to walk past the screens.</p></>}
          {project && <><h2 className="d3">{project.name}</h2><p>{project.what}</p></>}
          {stop === door && <><h2 className="d3">Room 2: field notes</h2><p>This room is not built yet. The articles are already open to read.</p></>}
        </div>
        <div className="room-actions">
          {project && <button type="button" className="cta" onClick={() => open(stop - 1)}>Look closer</button>}
          {stop === door && <Link href="/blog" className="cta">Read field notes</Link>}
          <button type="button" className="room-arrow" aria-label="Previous screen" disabled={stop === 0} onClick={() => go(stop - 1)}>←</button>
          <button type="button" className="room-arrow" aria-label="Next screen" disabled={stop === door} onClick={() => go(stop + 1)}>→</button>
        </div>
        <div className="room-stops" aria-hidden="true">
          {Array.from({ length: door + 1 }, (_, i) => <i key={i} data-on={i === stop} />)}
        </div>
      </div>
      {panel && (
        <RoomPanel
          screens={screens}
          start={panel}
          rectOf={(i) => sceneRef.current?.screenRect(i)}
          onMove={(i) => sceneRef.current?.goTo(i + 1, true)}
          onContact={onContact}
          onClose={closePanel}
        />
      )}
    </dialog>
  );
}
