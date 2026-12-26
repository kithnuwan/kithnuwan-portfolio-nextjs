'use client';

import { useState } from 'react';

// Illustrative levels in percent, not measurements: [seat, lift off, lift on].
const SEATS = [['Near seat', 82, 86], ['Middle seat', 48, 80], ['Far seat', 24, 76]];
const LISTENERS = [410, 560, 710];

const Person = ({ x, fill = '#5f7d94' }) => (
  <g fill={fill}>
    <circle cx={x} cy="196" r="17" />
    <path d={`M${x - 28} 262 q0 -44 28 -44 q28 0 28 44 z`} />
  </g>
);
const Wave = ({ x, y, delay }) => (
  <circle className="wave" cx={x} cy={y} r="34" fill="none" stroke="#35c5e8" strokeWidth="3" style={{ animationDelay: `${delay}s` }} />
);

export default function VoiceLiftDemo({ headingLevel: Heading = 'h3' }) {
  const [on, setOn] = useState(false);
  return (
    <div className="demo">
      <div className="demo-head">
        <Heading className="d3">Try it: turn voice lift on</Heading>
        <button type="button" className="switch" aria-pressed={on} onClick={() => setOn(!on)}>
          <i aria-hidden="true" />Voice lift is {on ? 'on' : 'off'}
        </button>
      </div>
      <div>
        <div aria-hidden="true" className="flex justify-between gap-3 px-[9%] pb-1.5 text-[15px] font-medium">
          <span>Ceiling microphone</span><span>Ceiling speakers</span>
        </div>
        <svg viewBox="0 0 800 314" role="img" aria-label="A long meeting table. One person speaks at the left end and three listeners sit further away. With voice lift on, ceiling speakers near the listeners reinforce the voice." className="w-full h-auto block">
          <rect width="800" height="314" fill="#0b1117" />
          <rect width="800" height="22" fill="#263746" />
          <rect x="95" y="22" width="90" height="12" rx="3" fill="#35c5e8" />
          {LISTENERS.map((x) => <path key={x} d={`M${x - 25} 22h50l-10 14h-30z`} fill="#5f7d94" />)}
          <Wave x={140} y={196} delay={0} /><Wave x={140} y={196} delay={1} />
          <g style={{ opacity: on ? 1 : 0, transition: 'opacity .4s' }}>
            {LISTENERS.map((x, i) => <Wave key={x} x={x} y={80} delay={0.3 * (i + 1)} />)}
          </g>
          <Person x={140} fill="#35c5e8" />
          {LISTENERS.map((x) => <Person key={x} x={x} />)}
          <rect x="70" y="252" width="690" height="16" rx="4" fill="#35566d" />
          <rect x="150" y="268" width="16" height="46" fill="#263746" />
          <rect x="660" y="268" width="16" height="46" fill="#263746" />
        </svg>
      </div>
      <div className="grid gap-2.5">
        {SEATS.map(([name, off, lifted]) => (
          <div key={name} className="level"><span>{name}</span><span><b style={{ width: `${on ? lifted : off}%` }} /></span></div>
        ))}
      </div>
      <p aria-live="polite">
        {on
          ? 'Each ceiling speaker adds a few decibels, so the far seat hears a natural voice.'
          : 'Without help, the voice fades along the table and the far seat strains to hear.'}
      </p>
      <p className="text-sm text-[var(--text-secondary)]">Illustration of the idea. The bars are not measurements.</p>
    </div>
  );
}
