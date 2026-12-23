import { ChevronDown } from 'lucide-react';
import { JsonLd } from '@/lib/seo';

// Answers use only facts already published elsewhere on this site.
// Edit freely: the FAQPage structured data is generated from this list.
export const FAQS = [
  {
    q: 'What does an AV and broadcast systems consultant do?',
    a: 'An AV and broadcast systems consultant designs the audio, video, control and conferencing systems for a space, then oversees how they are built. My work covers the full project lifecycle: presales consulting, system design, tender documentation, installation, commissioning, client training and post-delivery support.',
  },
  {
    q: 'What kinds of AV and broadcast projects do you deliver?',
    a: 'I deliver meeting rooms and boardrooms, auditoriums, smart classrooms, video walls, courtroom and remote-testimony systems, studios, outside broadcast (OB) vans, master control rooms and multilingual parliamentary broadcast systems. Clients include the Parliament of Sri Lanka, UNICEF, Unilever Sri Lanka, People\'s Bank, MAS Holdings and IWMI.',
  },
  {
    q: 'Which video conferencing platforms do you design meeting rooms for?',
    a: 'I design meeting rooms for Microsoft Teams Rooms, Zoom Rooms and Google Meet, as well as BYOD rooms where people present and join calls from their own laptops. Recent examples include 23 Teams Rooms for Unilever Sri Lanka and 19 rooms at People\'s Bank Tower.',
  },
  {
    q: 'Which AV and broadcast technologies do you work with?',
    a: 'I work with AV over IP, Dante audio networking, NDI, SDVoE and multicast networks, and with control and DSP platforms including Q-SYS, Biamp Tesira, Crestron, Extron, AMX and Kramer. Broadcast work includes Sony, Grass Valley, Ross Video, Vizrt, Blackmagic Design and BirdDog systems.',
  },
  {
    q: 'Do you work outside Colombo?',
    a: 'Yes. I am based in Colombo and deliver projects across Sri Lanka for government, enterprise and broadcast clients, with remote consulting available.',
  },
  {
    q: 'How quickly will I get a response to a project enquiry?',
    a: 'Enquiries sent through the contact form, by email or on WhatsApp (+94 777 046 928) receive a response within 24 hours.',
  },
];

export default function FAQ() {
  const schema = {
    '@type': 'FAQPage',
    mainEntity: FAQS.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <section id="faq" className="band">
      <JsonLd data={schema} />
      <h2 className="d2 rise mb-9">Common questions</h2>
      {FAQS.map(({ q, a }) => (
        <details key={q} className="faq">
          <summary><h3>{q}</h3><ChevronDown aria-hidden="true" /></summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
