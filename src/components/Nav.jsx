'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Knowledge' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/#about', label: 'About' },
];

export default function Nav() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    // Stay see-through while the homepage's 3D room fills the screen.
    const inRoom = () => document.querySelector('.walk[data-mode="walk"]')?.getBoundingClientRect().bottom > window.innerHeight * 1.6;
    const onScroll = () => setAtTop(window.scrollY < 20 || !!inRoom());
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="site-head" data-clear={pathname === '/' && atTop && !open}>
      <Link href="/" className="site-name">Kithnuwan Silva</Link>
      <nav id="site-nav" className="site-nav" aria-label="Main" data-open={open}>
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="head-actions">
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <a href="#contact" className="cta" onClick={() => setOpen(false)}>Let&apos;s talk</a>
      </div>
    </header>
  );
}
