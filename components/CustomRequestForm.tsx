'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { customRequestItems } from '@/lib/packages';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://api.webersol.com';

const field =
  'w-full min-h-[44px] rounded-xl bg-surfaceInset border border-slate-700 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-2 focus:outline-offset-1 focus:outline-steelBright';

export const CustomRequestForm = () => {
  const [items, setItems] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const toggle = (id: string) =>
    setItems((cur) => (cur.includes(id) ? cur.filter((i) => i !== id) : [...cur, id]));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    const body = {
      fullName: f.get('fullName'),
      email: f.get('email'),
      phone: f.get('phone'),
      company: f.get('company'),
      details: f.get('details'),
      billingMonths: f.get('billingMonths') ? Number(f.get('billingMonths')) : undefined,
      tawlkiConsent: f.get('tawlkiConsent') === 'on',
      website_confirm: f.get('website_confirm'),
      items,
    };
    setStatus('sending');
    try {
      const res = await fetch(`${API_URL}/custom-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not send your request.');
      setStatus('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your request.');
      setStatus('idle');
    }
  };

  return (
    <section id="custom" className="border-t border-slate-800/60 px-6 sm:px-8 lg:px-14 py-16">
      <div className="max-w-4xl mx-auto">
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">Need something different?</h2>
        <p className="text-slate-400 mb-8 max-w-2xl">
          Build a customised package. Tick what you need, add details in your own words, and we&apos;ll come back with a
          tailored quote and a payment link.
        </p>

        {status === 'done' ? (
          <div role="status" className="rounded-2xl bg-surface border border-success/40 p-8 flex gap-4 items-start">
            <CheckCircle2 className="w-7 h-7 text-success shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-xl font-bold">Request received</p>
              <p className="text-slate-300 mt-1">Thanks! We&apos;ll review it and get back to you by email shortly.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="rounded-2xl bg-surface border border-slate-800 p-6 sm:p-8 grid gap-6">
            <div className="grid gap-5 sm:grid-cols-3">
              {customRequestItems.map((g) => (
                <fieldset key={g.group}>
                  <legend className="text-xs font-mono uppercase tracking-widest text-steelBright mb-3">{g.group}</legend>
                  <div className="grid gap-2">
                    {g.items.map((it) => (
                      <label key={it.id} className="flex items-start gap-2.5 text-sm text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={items.includes(it.id)}
                          onChange={() => toggle(it.id)}
                          className="mt-0.5 h-4 w-4 accent-[var(--color-steel)]"
                        />
                        <span>{it.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>

            <div>
              <label htmlFor="cr-details" className="block text-sm font-semibold mb-1.5">
                Describe what you need
              </label>
              <textarea
                id="cr-details"
                name="details"
                rows={4}
                maxLength={4000}
                placeholder="e.g. 3 campaigns a month, 20 posts, Arabic and English captions..."
                className={field}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cr-name" className="block text-sm font-semibold mb-1.5">Your name *</label>
                <input id="cr-name" name="fullName" required maxLength={255} autoComplete="name" className={field} />
              </div>
              <div>
                <label htmlFor="cr-email" className="block text-sm font-semibold mb-1.5">Email *</label>
                <input id="cr-email" name="email" type="email" required maxLength={255} autoComplete="email" className={field} />
              </div>
              <div>
                <label htmlFor="cr-phone" className="block text-sm font-semibold mb-1.5">Phone / WhatsApp</label>
                <input id="cr-phone" name="phone" type="tel" maxLength={64} autoComplete="tel" className={field} />
              </div>
              <div>
                <label htmlFor="cr-company" className="block text-sm font-semibold mb-1.5">Company</label>
                <input id="cr-company" name="company" maxLength={255} autoComplete="organization" className={field} />
              </div>
              <div>
                <label htmlFor="cr-billing" className="block text-sm font-semibold mb-1.5">Preferred billing</label>
                <select id="cr-billing" name="billingMonths" defaultValue="" className={field}>
                  <option value="">Not sure yet</option>
                  <option value="1">Monthly</option>
                  <option value="3">3 months upfront</option>
                  <option value="6">6 months upfront</option>
                </select>
              </div>
            </div>

            {items.includes('tawlki-automation') && (
              <label className="flex items-start gap-2.5 text-sm text-slate-300 cursor-pointer rounded-xl bg-surfaceInset border border-slate-700 p-4">
                <input type="checkbox" name="tawlkiConsent" required className="mt-0.5 h-4 w-4 accent-[var(--color-steel)]" />
                <span>
                  Tawlki is a separate Webersol product. I agree that Webersol may share my name, email, phone and
                  company with Tawlki so it can set up my account.
                </span>
              </label>
            )}

            {/* Spam trap: hidden from people, bots tend to fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this empty
                <input name="website_confirm" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-amber hover:bg-amberBright disabled:opacity-60 text-onAccent font-semibold text-sm transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {status === 'sending' ? 'Sending…' : 'Request my custom package'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
