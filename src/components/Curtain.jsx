'use client';

import { usePathname } from 'next/navigation';

// Coral page transition. The key restarts the CSS animation on every route change.
export default function Curtain() {
  const pathname = usePathname();
  return <div key={pathname} className="curtain" aria-hidden="true" />;
}
