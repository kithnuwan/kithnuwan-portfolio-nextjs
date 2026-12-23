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
      <label>Company (optional)<input name="company" autoComplete="organization" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Budget in USD (optional)<input name="budget" placeholder="25,000 to 80,000" /></label>
      <label className="sm:col-span-2">Project type
        <select name="type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label className="sm:col-span-2">Message
        <textarea name="message" required rows={4} placeholder="Room type, number of seats and target date" />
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
