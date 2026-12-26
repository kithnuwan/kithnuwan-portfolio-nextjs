import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import { SOLUTIONS } from '@/lib/solutions';

const EMAIL = 'Kithnuwan@gmail.com';
const WHATSAPP = 'https://wa.me/94777046928';
const LINKEDIN = 'https://www.linkedin.com/in/kithnuwan-silva-70310310/';
const PROFILE_PDF = 'https://drive.google.com/file/d/177Z7aVVDH3tnKsN2hcSAffSgth3ITKWq/view?usp=sharing';
const LINKS = [['Home', '/'], ['Projects', '/projects'], ['Expertise', '/#expertise'], ['Insights', '/blog'], ['About', '/#about'], ['Contact', '#contact']];
const newTab = { target: '_blank', rel: 'noopener noreferrer' };

// Contact band and footer, on every page.
export default function SiteFooter() {
  return (
    <footer>
      <section id="contact" className="contact band">
        <div>
          <p className="label">Start a conversation</p>
          <h2 className="d2">Have a complex AV project? Let&apos;s engineer it.</h2>
          <p>
            Whether you are planning a new meeting environment, upgrading an existing AV system or developing a broadcast or
            integrated technology project, I welcome a conversation about the requirements.
          </p>
          <p className="contact-direct">Prefer a direct conversation? Contact me by email or WhatsApp.</p>
          <ul className="contact-links">
            <li><span>Email</span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><span>WhatsApp</span><a href={WHATSAPP} {...newTab}>+94 777 046 928</a></li>
            <li><span>Brochure</span><a href={PROFILE_PDF} {...newTab}>Solutions PDF</a></li>
          </ul>
        </div>
        <ContactForm />
      </section>
      <div className="site-foot">
        <div>
          <p className="foot-name">Kithnuwan Silva</p>
          <p className="label">AV Systems Architect <i>|</i> AV integration <i>•</i> Broadcast <i>•</i> Collaboration</p>
          <p>Designing and integrating technology for better communication, collaboration and production.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {LINKS.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}
            <li><a href={LINKEDIN} {...newTab}>LinkedIn</a></li>
          </ul>
          <ul>{SOLUTIONS.map((s) => <li key={s.slug}><Link href={`/solutions/${s.slug}`}>{s.name}</Link></li>)}</ul>
        </nav>
        <p className="foot-legal">© {new Date().getFullYear()} Kithnuwan Silva. All rights reserved.</p>
      </div>
    </footer>
  );
}
