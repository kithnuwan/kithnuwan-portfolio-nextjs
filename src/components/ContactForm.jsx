'use client';

import { useState } from 'react';

const WEB3FORMS_KEY = '820ad35d-3e02-4bcd-9fba-8ee0920068c8';
const TYPES = [
  'Microsoft Teams Room', 'Boardroom / Conference', 'Broadcast', 'Podcast Studio', 'Audio Conference / PA',
  'Smart Classroom', 'Auditorium', 'AV over IP', 'Other',
];

export default function ContactForm() {
  const [status, setStatus] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    const body = new FormData(form);
    body.append('access_key', WEB3FORMS_KEY);
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body });
      const data = await res.json();
      if (data.success) form.reset();
      setStatus(data.success ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Company (optional)<input name="company" autoComplete="organization" /></label>
      <label>Room type
        <select name="type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label>Number of seats (optional)<input name="seats" placeholder="14 seats, 3 rooms" /></label>
      <label>Target date (optional)<input name="target_date" placeholder="March 2027" /></label>
      <div className="sm:col-span-2 grid grid-cols-[96px_1fr] gap-4">
        <label>Currency
          <select name="budget_currency"><option>LKR</option><option>USD</option></select>
        </label>
        <label>Budget (optional)<input name="budget" inputMode="numeric" /></label>
      </div>
      <label className="sm:col-span-2">Message
        <textarea name="message" required rows={4} placeholder="What will people do in the room, and what is not working today?" />
      </label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button type="submit" className="cta" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send enquiry'}</button>
        <p role="status" className="font-semibold">
          {status === 'sent' && 'Enquiry sent. I will reply within 24 hours.'}
          {status === 'failed' && 'That did not send. Please try again or use WhatsApp.'}
        </p>
      </div>
    </form>
  );
}
