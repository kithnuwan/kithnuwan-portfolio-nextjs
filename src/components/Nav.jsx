'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '/', label: 'Home', on: (p) => p === '/' },
  { href: '/projects', label: 'Projects', on: (p) => p.startsWith('/projects') },
  { href: '/#expertise', label: 'Expertise', on: (p) => p.startsWith('/solutions') },
  { href: '/blog', label: 'Insights', on: (p) => p.startsWith('/blog') },
  { href: '/#about', label: 'About', on: () => false },
];

export default function Nav() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // While the phone menu is open, the page behind it can't scroll or take keyboard focus.
  useEffect(() => {
    if (!open) return undefined;
    const behind = document.querySelectorAll('main, article, footer');
    const wide = window.matchMedia('(min-width: 961px)');
    const close = () => setOpen(false);
    const onKey = (e) => e.key === 'Escape' && close();
    behind.forEach((el) => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className="site-head" data-clear={pathname === '/' && atTop && !open}>
      <Link href="/" className="site-name" onClick={() => pathname === '/' && window.scrollTo(0, 0)}>
        <svg viewBox="0 0 40 32" aria-hidden="true">
          {[8, 18, 30, 14, 24, 10].map((h, i) => <rect key={i} x={2 + i * 6.6} y={16 - h / 2} width="2.6" height={h} rx="1.3" />)}
        </svg>
        <span>Kithnuwan Silva<small>AV Systems Architect</small></span>
      </Link>
      <nav id="site-nav" className="site-nav" aria-label="Main" data-open={open}>
        {LINKS.map(({ href, label, on }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={on(pathname) ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="head-actions">
        <a href="#contact" className="cta" onClick={() => setOpen(false)}>Let&apos;s talk</a>
        <button type="button" className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
