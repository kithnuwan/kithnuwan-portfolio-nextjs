import { Building2, CalendarDays, Cast, Network, RadioTower, SlidersHorizontal, Video, Volume2 } from 'lucide-react';
import HeroLight from '@/components/home/HeroLight';
import { SIGNALS } from '@/lib/home';

const ICONS = { Video, Audio: Volume2, Network, Control: SlidersHorizontal, Broadcast: RadioTower };

// Drawn in the portrait's own pixel space (1362 x 1155): five signals run in behind the
// shoulder and one waveform comes out on the other side.
const ROWS = [120, 262, 404, 546, 688];
const intoPortrait = (y) => `M300 ${y} C 440 ${y}, 400 ${640 + (y - 404) * 0.25}, 720 ${700 + (y - 404) * 0.12}`;
const BARS = Array.from({ length: 27 }, (_, i) => {
  const swell = Math.sin((i / 26) * Math.PI);
  return Math.round(16 + 230 * swell * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + 0.6))));
});

export default function Hero() {
  return (
    <section className="hero" id="top">
      <HeroLight />
      <div className="hero-copy">
        <p className="label">AV integration <i>/</i> Broadcast <i>/</i> Collaboration</p>
        <h1>I design the technology behind <em>the experience.</em></h1>
        <p className="hero-lead">
          I design, integrate and program advanced AV, broadcast and collaboration systems — turning complex technical
          requirements into seamless, reliable experiences.
        </p>
        <ul className="hero-proof">
          <li><CalendarDays aria-hidden="true" /><span><strong>20+</strong> years of experience</span></li>
          <li><Building2 aria-hidden="true" /><span><strong>460+</strong> meeting room solutions secured in the last two years</span></li>
        </ul>
        <div className="hero-actions">
          <a href="#projects" className="cta">Explore my projects</a>
          <a href="#process" className="cta-line">See how I work</a>
        </div>
      </div>

      <div className="hero-stage">
        <svg className="hero-signals" viewBox="0 0 1362 1155" aria-hidden="true">
          {ROWS.map((y, i) => (
            <g key={y} style={{ '--i': i }}>
              <path className="wire" d={intoPortrait(y)} pathLength="1" />
              <path className="pulse" d={intoPortrait(y)} pathLength="1" />
              <circle cx="300" cy={y} r="6" />
            </g>
          ))}
          <g className="bars">
            <path className="wire" d="M900 470 H1440" pathLength="1" />
            {BARS.map((h, i) => <rect key={i} x={1062 + i * 14} y={470 - h / 2} width="4" height={h} rx="2" style={{ '--i': i }} />)}
          </g>
        </svg>
        <ul className="hero-labels" aria-label="Disciplines">
          {SIGNALS.map((name, i) => {
            const Icon = ICONS[name] || Cast;
            return <li key={name} style={{ top: `${(ROWS[i] / 1155) * 100}%`, '--i': i }}><Icon aria-hidden="true" />{name}</li>;
          })}
        </ul>
        <img
          className="hero-portrait"
          src="/assets/images/home/portrait-blue.webp"
          srcSet="/assets/images/home/portrait-blue-760.webp 760w, /assets/images/home/portrait-blue.webp 1362w"
          sizes="(max-width: 860px) 92vw, 46vw"
          width={1362}
          height={1155}
          alt="Kithnuwan Silva"
          fetchPriority="high"
        />
      </div>
      <svg className="hero-wave" viewBox="0 0 2400 160" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M0 80 q50 ${100 - k * 38} 100 0 ${'t100 0 '.repeat(23)}`} />
        ))}
      </svg>
    </section>
  );
}
