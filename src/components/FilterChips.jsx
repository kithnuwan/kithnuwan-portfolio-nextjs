'use client';

export default function FilterChips({ label, options, value, onChange }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {['All', ...options].map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}
