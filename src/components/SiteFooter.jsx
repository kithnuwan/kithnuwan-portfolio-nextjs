import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import { SOLUTIONS } from '@/lib/solutions';

const CONTACTS = [
  ['WhatsApp +94 777 046 928', 'https://wa.me/94777046928'],
  ['Kithnuwan@gmail.com', 'mailto:Kithnuwan@gmail.com'],
  ['LinkedIn', 'https://www.linkedin.com/in/kithnuwan-silva-70310310/'],
  ['Download the solutions PDF', 'https://drive.google.com/file/d/177Z7aVVDH3tnKsN2hcSAffSgth3ITKWq/view?usp=sharing'],
];

// Contact band and footer, on every page.
export default function SiteFooter() {
  return (
    <footer>
      <section id="contact" className="contact band split">
        <div className="rise">
          <h2 className="d2">Planning a room or a studio?</h2>
          <p className="mt-4 max-w-lg text-[19px]">Send the room type, the number of seats and your target date. I reply within 24 hours.</p>
          <ul className="contact-links mt-8">
            {CONTACTS.map(([label, href]) => (
              <li key={href}>
                <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[19px]">Colombo, Sri Lanka</p>
        </div>
        <ContactForm />
      </section>
      <div className="site-foot">
        <span className="py-1.5 mr-auto">© {new Date().getFullYear()} Kithnuwan Silva</span>
        {SOLUTIONS.map((s) => <Link key={s.slug} href={`/solutions/${s.slug}`}>{s.name}</Link>)}
      </div>
    </footer>
  );
}
