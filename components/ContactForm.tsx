'use client';

import Icon from './Icon';
import { clearDraft, updateDraft } from '@/lib/draft';
import { useEffect, useRef, useState, type FormEvent } from 'react';

const EMAIL = 'anuragnepal2062@gmail.com';
const SENT = 'Your message has been sent. I will reply soon.';
type Status = { text: string; tone?: 'ok' | 'error'; mailto?: string };

/** Sends through Web3Forms. Without JavaScript it falls back to a normal POST. */
export default function ContactForm({ subject = 'New project inquiry from anuragnepal.com.np', path = '/' }: { subject?: string; path?: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(location.search).get('sent') !== '1') return;
    setStatus({ text: SENT, tone: 'ok' });
    history.replaceState(null, '', location.pathname + location.hash);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const fields = Array.from(el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]'));
    let first: (typeof fields)[number] | undefined, bads = 0;
    for (const f of fields) {
      const v = f.value.trim();
      const bad = !v || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      f.setAttribute('aria-invalid', String(bad));
      if (bad) { first ??= f; bads++; }
    }
    if (first) {
      const text = bads > 1 ? 'Please fill in the marked fields.' : first.type === 'email' ? 'Please enter a valid email address.' : 'Please fill in the marked field.';
      setStatus({ text, tone: 'error' });
      first.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(el).entries()) as Record<string, string>;
    delete data.redirect;
    setBusy(true);
    setStatus({ text: '' });
    try {
      const res = await fetch(el.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || json.success !== true) throw new Error(json.message);
      form.current?.reset();
      clearDraft();
      setStatus({ text: SENT, tone: 'ok' });
    } catch {
      // Keep the inquiry: offer the same message as a prefilled email.
      const subject = encodeURIComponent(`Project inquiry from ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`);
      setStatus({ text: 'The form could not be sent right now.', tone: 'error', mailto: `mailto:${EMAIL}?subject=${subject}&body=${body}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      ref={form} className="form" action="https://api.web3forms.com/submit" method="POST" noValidate onSubmit={submit}
      onInput={(e) => {
        const field = e.target as HTMLInputElement;
        field.removeAttribute('aria-invalid');
        // The message goes with the problem it was about.
        if (status.tone === 'error' && !status.mailto && !form.current?.querySelector('[aria-invalid="true"]')) setStatus({ text: '' });
        updateDraft(field.name, field.value);
      }}
    >
      <input type="hidden" name="access_key" value="e5634fad-482c-467d-9d10-8a8afbbbe570" />
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="from_name" value="anuragnepal.com.np" />
      <input type="hidden" name="redirect" value={`https://anuragnepal.com.np${path}?sent=1#contact`} />
      <input className="honeypot" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="field">
        <label htmlFor="name">Name</label>
        <input type="text" id="name" name="name" autoComplete="name" aria-describedby="form-status" required maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" autoComplete="email" aria-describedby="form-status" required maxLength={150} />
      </div>
      <div className="field field-wide">
        <label htmlFor="message">What are you building?</label>
        <textarea id="message" name="message" rows={4} aria-describedby="form-status" required maxLength={5000} />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Sending' : 'Send message'} <Icon name="send" /></button>
      <p className="form-status" id="form-status" role="status" aria-live="polite" data-tone={status.tone}>
        {status.tone && <Icon name={status.tone === 'ok' ? 'available' : 'warning'} />}
        {status.text} {status.mailto && <a href={status.mailto}>Send it by email instead</a>}
      </p>
    </form>
  );
}
