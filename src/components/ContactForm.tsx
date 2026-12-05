'use client';
import { useRef, useState, type FormEvent } from 'react';
import { whatsappDigits } from '@/lib/phone';

export default function ContactForm({ canSend, email, whatsapp }: {
  canSend: boolean; email: string; whatsapp?: string;
}) {
  const requestId = useRef('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const recipient = whatsapp?.match(/^https:\/\/wa\.me\/(\d+)\/?$/)?.[1];
  const channel = recipient ? 'WhatsApp' : 'email';
  function draftLink(brief: string) {
    const body = encodeURIComponent(brief);
    return recipient
      ? 'https://wa.me/' + recipient + '?text=' + body
      : 'mailto:' + email + '?subject=Project%20enquiry&body=' + body;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    const name = String(payload.name).trim();
    const phone = whatsappDigits(String(payload.whatsapp));
    if (!name || !phone) {
      setError(name ? 'Enter a WhatsApp number with country code, such as +62.' : 'Enter your name.');
      (form.elements.namedItem(name ? 'whatsapp' : 'name') as HTMLInputElement).focus();
      return;
    }
    const brief = ['Hi Gabriela, I’m ' + name + '. I’d like to work with you.',
      'WhatsApp: +' + phone, String(payload.message).trim()].filter(Boolean).join('\n');
    setDraft(brief);
    if (!canSend) {
      window.location.assign(draftLink(brief));
      return;
    }
    setError('');
    setSending(true);
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, id: requestId.current }),
        signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (response.ok && result.ok === true) setSent(true);
      else setError(result.error || 'Delivery could not be confirmed. Please try again.');
    } catch {
      setError('Delivery could not be confirmed. Please retry or contact me directly.');
    } finally {
      setSending(false);
    }
  }

  if (sent) return (
    <div className="contact-form confirmation" role="status">
      <h2>Enquiry received.</h2>
      <p>Thank you for getting in touch. I’ll follow up on WhatsApp.</p>
    </div>
  );
  return (
    <form method="post" onSubmit={submit} className="contact-form"
      onChange={() => { requestId.current = ''; setError(''); setDraft(''); }}>
      <h2>Project enquiry</h2>
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={100} readOnly={sending} />
      </label>
      <label>
        WhatsApp number
        <input name="whatsapp" type="tel" autoComplete="tel" required
          maxLength={40} placeholder="+62 812 3456 7890" readOnly={sending} />
      </label>
      <label>
        Message (optional)
        <textarea name="message" rows={4} maxLength={3000} readOnly={sending}
          placeholder="Tell me about your brand, project or timeline." />
      </label>
      <label hidden>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <p>{canSend
        ? 'I’ll reply to the WhatsApp number you share here.'
        : 'This opens a draft in ' + channel + '. Press Send there to complete your enquiry.'}</p>
      {error && <div role="alert">
        <p>{error}</p>
        {draft && <a className="text-link" href={draftLink(draft)}>Continue via {channel} ↗</a>}
      </div>}
      <button className="btn" disabled={sending}>
        {sending ? 'Sending…' : canSend ? 'Send enquiry' : 'Continue via ' + channel + ' ↗'}
      </button>
    </form>
  );
}
