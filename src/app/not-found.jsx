import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-head min-h-[70vh]">
      <h1 className="d1 up">This page is not here</h1>
      <p className="up up2 mt-5 max-w-xl text-xl">The link may be old or mistyped. The projects and field notes are a good place to start.</p>
      <div className="up up3 mt-8 flex flex-wrap gap-3.5">
        <Link href="/projects" className="cta">See projects</Link>
        <Link href="/blog" className="cta-line">Read field notes</Link>
      </div>
    </main>
  );
}
