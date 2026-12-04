'use client';
import { useRef, useState, type FormEvent } from 'react';
export default function ContactForm() {
  const requestId = useRef('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== 'idle') return;
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setState('sending');
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, id: requestId.current }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setState('sent');
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Please try again or use the email link.',
      );
      setState('idle');
    }
  }
  if (state === 'sent')
    return (
      <div className="contact-form confirmation" role="status">
        <h2>Enquiry received.</h2>
        <p>
          Thank you for sharing your brief. I’ll use the email address you
          provided to follow up.
        </p>
      </div>
    );
  return (
    <form onSubmit={submit} className="contact-form">
      <h2>Project enquiry</h2>
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <input type="hidden" name="service" value="content-creator" />
      <label>
        Project brief
        <textarea
          name="message"
          rows={5}
          minLength={10}
          maxLength={3000}
          required
          placeholder="What are you making, who is it for, and when do you need it?"
        />
      </label>
      <label hidden>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  );
}
