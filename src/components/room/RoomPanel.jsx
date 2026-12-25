'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

// Keyframe that puts the photo exactly over its screen in the 3D room.
const overScreen = (photo, rect) => {
  const to = photo.getBoundingClientRect();
  return {
    transformOrigin: '0 0',
    transform: `translate(${rect.x - to.x}px, ${rect.y - to.y}px) scale(${rect.width / to.width}, ${rect.height / to.height})`,
  };
};

export default function RoomPanel({ screens, start, rectOf, onMove, onContact, onClose }) {
  const [index, setIndex] = useState(start.index);
  const dialogRef = useRef(null);
  const photoRef = useRef(null);
  const closing = useRef(false);
  const s = screens[index];

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    if (start.rect) {
      photoRef.current.animate([overScreen(photoRef.current, start.rect), { transformOrigin: '0 0', transform: 'none' }], { duration: 650, easing: EASE });
    }
  }, [start]);

  const step = (by) => {
    const next = (index + by + screens.length) % screens.length;
    setIndex(next);
    onMove(next);
  };

  // The photo changes in place when stepping through projects.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    photoRef.current.animate([{ opacity: 0.2, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE });
  }, [index]);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    dialogRef.current.dataset.closing = 'true';
    const rect = rectOf(index);
    if (rect) {
      await photoRef.current
        .animate([{ transformOrigin: '0 0', transform: 'none' }, overScreen(photoRef.current, rect)], { duration: 450, easing: EASE, fill: 'forwards' })
        .finished.catch(() => {});
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="room-panel"
      aria-label={s.name}
      onCancel={(e) => { e.preventDefault(); e.stopPropagation(); close(); }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      <div className="room-panel-photo"><img ref={photoRef} src={s.photo} alt={s.name} width="1440" height="900" /></div>
      <div className="room-panel-info paper">
        <button type="button" className="cta-line self-end" onClick={close}>Close</button>
        <div aria-live="polite">
          <h2 className="d3">{s.name}</h2>
          <p className="mt-3">{s.what}</p>
          <dl className="room-facts">
            {s.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={s.href} className="cta">Read case study</Link>
          <button type="button" className="cta-line" onClick={onContact}>Discuss a similar project</button>
        </div>
        <div className="flex gap-2 mt-auto">
          <button type="button" className="room-arrow" aria-label="Previous project" onClick={() => step(-1)}>←</button>
          <button type="button" className="room-arrow" aria-label="Next project" onClick={() => step(1)}>→</button>
        </div>
      </div>
    </dialog>
  );
}
