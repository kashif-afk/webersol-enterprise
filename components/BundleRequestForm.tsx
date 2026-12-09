'use client';

import React, { useState } from 'react';
import { ArrowRight, Mail, Send, CheckCircle2 } from 'lucide-react';
import {
  priceFor,
  formatUsd,
  packageItemIds,
  CONTACT_EMAIL,
  type BillingPeriod,
  type PricingPackage,
} from '@/lib/packages';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://api.webersol.com';

const field =
  'w-full min-h-[44px] rounded-xl bg-surfaceInset border border-slate-700 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-2 focus:outline-offset-1 focus:outline-steelBright';

interface Props {
  items: PricingPackage[];
  months: BillingPeriod;
  offer: boolean;
}

/** Plain-text summary of the bundle, used in the request and in the email fallback. */
function buildSummary(items: PricingPackage[], months: BillingPeriod, offer: boolean): string {
  let full = 0;
  let total = 0;
  const lines = items.map((p) => {
    const c = priceFor(p, months, offer);
    full += c.full;
    total += c.total;
    const disc = c.discount ? `, ${Math.round(c.discount * 100)}% Christmas offer` : '';
    return `- ${p.name}: ${formatUsd(p.monthly)}/month x ${months}${disc} = ${formatUsd(c.total)}`;
  });
  const saved = Math.round((full - total) * 100) / 100;
  const billing = months === 1 ? 'Monthly' : `${months} months paid upfront`;
  return [
    'Bundle:',
    ...lines,
    `Billing: ${billing}`,
    saved > 0 ? `Full price: ${formatUsd(full)} (you save ${formatUsd(saved)})` : '',
    `${months === 1 ? 'Total per month' : 'Total'}: ${formatUsd(total)}`,
    '(Prices shown on the website; final price is confirmed before payment.)',
  ]
    .filter(Boolean)
    .join('\n');
}

export const BundleRequestForm = ({ items, months, offer }: Props) => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const summary = buildSummary(items, months, offer);
  const hasTawlki = items.some((p) => packageItemIds[p.id]?.includes('tawlki-automation'));
  const empty = items.length === 0;

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Bundle enquiry: ${items.map((p) => p.name).join(' + ')}`,
  )}&body=${encodeURIComponent(`Hello Webersol,\n\nI would like to go ahead with this bundle:\n\n${summary}\n\nMy name:\nPhone / WhatsApp:\nCompany:\n`)}`;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    const note = String(f.get('note') ?? '').trim();
    const body = {
      kind: 'bundle',
      fullName: f.get('fullName'),
      email: f.get('email'),
      phone: f.get('phone'),
      company: f.get('company'),
      details: note ? `${summary}\n\nCustomer note: ${note}` : summary,
      billingMonths: months,
      tawlkiConsent: f.get('tawlkiConsent') === 'on',
      website_confirm: f.get('website_confirm'),
      items: Array.from(new Set(items.flatMap((p) => packageItemIds[p.id] ?? []))),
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

  if (status === 'done') {
    return (
      <div role="status" className="mt-6 rounded-xl border border-success/40 bg-surfaceInset p-5 flex gap-3 items-start">
        <CheckCircle2 className="w-6 h-6 text-success shrink-0" aria-hidden="true" />
        <div>
          <p className="font-display text-lg font-bold">Bundle request received</p>
          <p className="text-sm text-slate-300 mt-1">
            Thanks! We&apos;ll confirm the details by email and send your payment link. Nothing is charged until you
            confirm.
          </p>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <>
        <button
          type="button"
          disabled={empty}
          onClick={() => setOpen(true)}
          className="mt-6 w-full flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-steel hover:bg-steelBright disabled:opacity-50 disabled:hover:bg-steel text-onAccentLight font-semibold text-sm transition-colors"
        >
          <span>Continue with this bundle</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <p className="mt-2 text-xs text-slate-400 text-center">
          Next: your details, then we send a payment link. Nothing is charged on this page.
        </p>
      </>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 border-t border-slate-800 pt-5">
      <div>
        <h4 className="font-display text-lg font-bold">Your details</h4>
        <p className="text-xs text-slate-400 mt-1">Your bundle and total above are included automatically.</p>
      </div>

      <pre className="whitespace-pre-wrap rounded-xl bg-surfaceInset border border-slate-800 p-3 text-xs text-slate-300 font-sans">
        {summary}
      </pre>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="br-name" className="block text-sm font-semibold mb-1.5">Your name *</label>
          <input id="br-name" name="fullName" required maxLength={255} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="br-email" className="block text-sm font-semibold mb-1.5">Email *</label>
          <input id="br-email" name="email" type="email" required maxLength={255} autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="br-phone" className="block text-sm font-semibold mb-1.5">Phone / WhatsApp</label>
          <input id="br-phone" name="phone" type="tel" maxLength={64} autoComplete="tel" className={field} />
        </div>
        <div>
          <label htmlFor="br-company" className="block text-sm font-semibold mb-1.5">Company</label>
          <input id="br-company" name="company" maxLength={255} autoComplete="organization" className={field} />
        </div>
      </div>

      <div>
        <label htmlFor="br-note" className="block text-sm font-semibold mb-1.5">Anything we should know? (optional)</label>
        <textarea id="br-note" name="note" rows={3} maxLength={1500} className={field} />
      </div>

      {hasTawlki && (
        <label className="flex items-start gap-2.5 text-sm text-slate-300 cursor-pointer rounded-xl bg-surfaceInset border border-slate-700 p-4">
          <input type="checkbox" name="tawlkiConsent" required className="mt-0.5 h-4 w-4 accent-[var(--color-steel)]" />
          <span>
            Tawlki is included in this plan and is a separate Webersol product. I agree that Webersol may share my
            name, email, phone and company with Tawlki to set up my account when my plan starts.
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

      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-amber hover:bg-amberBright disabled:opacity-60 text-onAccent font-semibold text-sm transition-colors"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        {status === 'sending' ? 'Sending…' : 'Send my bundle request'}
      </button>

      <a
        href={mailto}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] text-sm text-steelBright hover:text-white transition-colors"
      >
        <Mail className="w-4 h-4" aria-hidden="true" />
        Or email us this bundle directly
      </a>
    </form>
  );
};
