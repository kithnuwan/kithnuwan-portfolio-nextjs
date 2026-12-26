'use client';

import { useEffect, useRef } from 'react';

// Soft blue light that follows a mouse inside the hero. Touch screens and reduced motion skip it.
export default function HeroLight() {
  const ref = useRef(null);
  useEffect(() => {
    const light = ref.current;
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    const hero = light.parentElement;
    const move = (e) => {
      const box = hero.getBoundingClientRect();
      light.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`;
      light.dataset.on = 'true';
    };
    const leave = () => { light.dataset.on = 'false'; };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <span ref={ref} className="hero-light" aria-hidden="true" />;
}
