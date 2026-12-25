'use client';

// Loading cover for the homepage: one small screen lights up per project photo as it arrives,
// then three panels sweep away. Without JavaScript it is never shown (see the noscript style).
export default function Opening({ phase, loaded, total }) {
  if (phase === 'gone') return null;
  const percent = Math.round((loaded / total) * 100);
  return (
    <div className="opening" data-phase={phase}>
      <i /><i />
      <div className="opening-front" role="progressbar" aria-label="Loading the control room" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="opening-screens" aria-hidden="true">
          {Array.from({ length: total }, (_, n) => <span key={n} data-on={n < loaded} />)}
        </div>
        <div className="opening-text" aria-hidden="true">
          <strong>{percent}%</strong>
          <span>Switching the screens on</span>
        </div>
      </div>
      <noscript><style>{'.opening{display:none!important}.walk *{animation:none!important}'}</style></noscript>
    </div>
  );
}
