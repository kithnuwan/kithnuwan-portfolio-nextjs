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

// The button that opens the 3D control room. The same projects are on the page as photos,
// so anyone who cannot or does not want to see the room misses nothing.
export default function EnterRoom({ screens }) {
  const [inside, setInside] = useState(false);
  const [notice, setNotice] = useState('');
  const buttonRef = useRef(null);

  // The phone's back button leaves the room rather than the page.
  useEffect(() => {
    if (!inside) return undefined;
    window.history.pushState(null, '', '#inside');
    const leave = () => setInside(false);
    window.addEventListener('popstate', leave);
    return () => {
      window.removeEventListener('popstate', leave);
      buttonRef.current?.focus({ preventScroll: true });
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

  const contact = () => {
    window.history.replaceState(null, '', '#contact');
    setInside(false);
    setTimeout(() => document.getElementById('contact')?.scrollIntoView(), 50);
  };

  return (
    <>
      <button ref={buttonRef} type="button" className="cta" onClick={enter}>Enter the control room</button>
      <p role="status" className="basis-full empty:hidden">{notice}</p>
      {inside && (
        <RoomStage
          screens={screens}
          onExit={() => window.history.back()}
          onContact={contact}
          onFail={() => { setNotice('The 3D room could not load, so the projects are shown as photos below.'); window.history.back(); }}
        />
      )}
    </>
  );
}
