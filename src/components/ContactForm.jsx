'use client';

import { useState } from 'react';

const WEB3FORMS_KEY = '820ad35d-3e02-4bcd-9fba-8ee0920068c8';
const TYPES = [
  'Meeting rooms & collaboration', 'Broadcast & production', 'AV integration', 'Video walls & displays', 'Audio & DSP',
  'Control systems', 'Other',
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
    <form onSubmit={submit} className="enquiry">
      <label>Your name<input name="name" required autoComplete="name" /></label>
      <label>Organisation<input name="company" autoComplete="organization" /></label>
      <label>Work email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
      <label>Project type
        <select name="type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label>Project location<input name="location" /></label>
      <label className="full">Project overview<textarea name="message" required rows={5} /></label>
      {/* Spam trap: people never see it, and Web3Forms rejects anything that ticks it. */}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" />
      <p className="full enquiry-note">Your details reach me by email through Web3Forms and are used only to reply to this enquiry.</p>
      <div className="full enquiry-send">
        <button type="submit" className="cta" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send project enquiry'}</button>
        <p role="status">
          {status === 'sent' && 'Thank you for getting in touch. Your enquiry has been received.'}
          {status === 'failed' && 'That did not send. Please try again, or use email or WhatsApp.'}
        </p>
      </div>
    </form>
  );
}
