'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Check, Minus, Gift } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { CustomRequestForm } from './CustomRequestForm';
import { BundleRequestForm } from './BundleRequestForm';
import { WeberPilotSection } from './WeberPilotSection';
import {
  packages,
  packageFamilies,
  customQuoteItems,
  TAWLKI,
  priceFor,
  isOfferActive,
  OFFER_END_LABEL,
  formatUsd,
  type BillingPeriod,
  type PackageFamily,
  type PricingPackage,
} from '@/lib/packages';

const BILLING: { months: BillingPeriod; label: string; hint?: string }[] = [
  { months: 1, label: 'Monthly' },
  { months: 3, label: '3 months', hint: '10% off' },
  { months: 6, label: '6 months', hint: '20% off' },
];

// Offer state is time-based. The static build assumes "active"; the browser then
// corrects it, so the page flips automatically once the end date passes.
const subscribeNoop = () => () => {};
const useOfferActive = () =>
  useSyncExternalStore(subscribeNoop, () => isOfferActive(), () => true);

function priceNote(pkg: PricingPackage, months: BillingPeriod, offer: boolean): { save: string; detail: string } {
  if (months === 1) return { save: '', detail: offer ? 'Billed monthly. Pay 3 months ahead for 10% off, or 6 months for 20% off.' : 'Billed monthly.' };
  const p = priceFor(pkg, months, offer);
  const sum = `${formatUsd(pkg.monthly)} × ${months} months = ${formatUsd(p.full)}`;
  if (!p.discount) {
    return {
      save: '',
      detail: `${sum} paid upfront (${formatUsd(p.perMonth)} a month)`,
    };
  }
  return {
    save: `You save ${formatUsd(p.saved)} (${Math.round(p.discount * 100)}% off)`,
    detail: `${sum} − ${formatUsd(p.saved)} = ${formatUsd(p.total)} paid upfront (${formatUsd(p.perMonth)} a month)`,
  };
}

export const PackagesPageClient = () => {
  const [family, setFamily] = useState<PackageFamily>('social');
  const [months, setMonths] = useState<BillingPeriod>(1);
  const [selected, setSelected] = useState<Record<PackageFamily, string | null>>({
    social: 'growth',
    search: null,
  });
  const offer = useOfferActive();

  const visible = packages.filter((p) => p.family === family);

  const toggle = (pkg: PricingPackage) =>
    setSelected((s) => ({ ...s, [pkg.family]: s[pkg.family] === pkg.id ? null : pkg.id }));

  const items = (Object.values(selected).filter(Boolean) as string[])
    .map((id) => packages.find((p) => p.id === id)!)
    .filter(Boolean);
  const totals = items.reduce(
    (acc, p) => {
      const c = priceFor(p, months, offer);
      return { full: acc.full + c.full, total: acc.total + c.total };
    },
    { full: 0, total: 0 },
  );
  const saved = Math.round((totals.full - totals.total) * 100) / 100;

  const segBtn = (active: boolean) =>
    `px-4 min-h-[44px] rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steelBright ${
      active ? 'bg-steel text-onAccentLight' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <main className="min-h-screen bg-obsidian text-white">
      {/* Hero + controls */}
      <section className="relative overflow-hidden px-6 sm:px-8 lg:px-14 pt-24 sm:pt-28 pb-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/3 top-0 h-72 w-72 rounded-full bg-steel/10 blur-[130px]" />
          <div className="absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-amber/5 blur-[110px]" />
        </div>

        <div className="relative max-w-7xl mx-auto">
          <Reveal>
            {offer && (
              <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 rounded-full bg-amber/15 border border-amber/30 text-xs sm:text-sm font-semibold text-amber mb-6">
                <Gift className="w-4 h-4" aria-hidden="true" />
                <span>Christmas &amp; New Year offer</span>
                <span className="font-normal text-slate-300">
                  Pay 3 months upfront for 10% off, or 6 months for 20% off, on every plan. Ends {OFFER_END_LABEL}.
                </span>
              </div>
            )}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 max-w-4xl">
              Pick a lane,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-steel via-steelBright to-white">
                then stack what you need
              </span>
            </h1>
            <p className="max-w-2xl text-slate-300 text-lg leading-relaxed">
              Choose a package family: social media growth on Meta, or search and website on Google. Pick a tier, then
              mix both and the bundle below adds it up. Ad budget is always paid by you, straight to Meta or Google.
            </p>
          </Reveal>

          <div className="mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-end sm:justify-between gap-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-2">Package family</p>
              <div
                role="group"
                aria-label="Package family"
                className="flex gap-1 p-1 rounded-xl bg-surface border border-slate-800"
              >
                {packageFamilies.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={family === f.id}
                    onClick={() => setFamily(f.id)}
                    className={`flex-1 sm:flex-none ${segBtn(family === f.id)}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-2">Billing</p>
              <div
                role="group"
                aria-label="Billing period"
                className="flex gap-1 p-1 rounded-xl bg-surface border border-slate-800"
              >
                {BILLING.map((b) => (
                  <button
                    key={b.months}
                    type="button"
                    aria-pressed={months === b.months}
                    onClick={() => setMonths(b.months)}
                    className={`flex-1 sm:flex-none ${segBtn(months === b.months)}`}
                  >
                    {b.label}
                    {b.hint && offer && (
                      <span className={`block text-[11px] font-medium leading-none -mt-0.5 ${months === b.months ? 'text-onAccentLight/85' : 'text-amber'}`}>
                        {b.hint}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="px-6 sm:px-8 lg:px-14 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 pt-4">
            {visible.map((pkg) => {
              const c = priceFor(pkg, months, offer);
              const note = priceNote(pkg, months, offer);
              const on = selected[pkg.family] === pkg.id;
              return (
                <article
                  key={pkg.id}
                  className={`relative flex flex-col gap-4 rounded-2xl bg-surface p-6 border ${
                    pkg.popular ? 'border-2 border-amber' : 'border-slate-800'
                  } ${on ? 'ring-2 ring-steel/60' : ''}`}
                >
                  {pkg.badge && (
                    <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-amber text-onAccent text-xs font-semibold">
                      {pkg.badge}
                    </span>
                  )}
                  <div>
                    <h2 className="font-display text-2xl font-bold">{pkg.name}</h2>
                    <p className="text-sm text-slate-400 mt-1">{pkg.tagline}</p>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight whitespace-nowrap">
                      {formatUsd(months === 1 ? pkg.monthly : c.total)}
                    </span>
                    <span className="text-slate-400 whitespace-nowrap">
                      {months === 1 ? '/ month' : `for ${months} months`}
                    </span>
                    {c.discount > 0 && <s className="text-slate-500 whitespace-nowrap">{formatUsd(c.full)}</s>}
                  </div>

                  {offer && (
                    <div className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm">
                      <p className="flex items-center gap-2 font-semibold text-amber">
                        <Gift className="w-4 h-4" aria-hidden="true" />
                        Christmas &amp; New Year offer
                      </p>
                      <ul className="mt-2 grid gap-3 text-slate-300">
                        {([3, 6] as const).map((m) => {
                          const o = priceFor(pkg, m, true);
                          return (
                            <li key={m}>
                              <p>
                                <b className="text-white">{Math.round(o.discount * 100)}% off</b> when you pay {m} months upfront
                              </p>
                              <p className="mt-0.5">
                                <b className="text-white tabular-nums">{formatUsd(o.total)}</b> total{' '}
                                <s className="text-slate-500 tabular-nums">{formatUsd(o.full)}</s>
                              </p>
                              <p className="text-success font-semibold tabular-nums">You save {formatUsd(o.saved)}</p>
                              <p className="text-xs text-slate-400 tabular-nums">
                                {formatUsd(o.perMonth)}/mo instead of {formatUsd(pkg.monthly)}/mo
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-1.5 text-xs text-slate-400">Ends {OFFER_END_LABEL}.</p>
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-success min-h-[21px]">{note.save}</p>
                    <p className="text-xs text-slate-400">{note.detail}</p>
                  </div>

                  <ul className="flex-1 grid gap-2.5">
                    {pkg.features.map((f) => (
                      <li
                        key={f.text}
                        className={`flex items-start gap-2.5 text-sm ${
                          f.kind === 'none' ? 'text-slate-500' : f.kind === 'inherit' ? 'font-semibold text-white' : 'text-slate-300'
                        }`}
                      >
                        {f.kind === 'none' ? (
                          <Minus className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Check className="w-4 h-4 mt-0.5 shrink-0 text-success" aria-hidden="true" />
                        )}
                        <span>
                          {f.text}
                          {f.note && <em className="not-italic text-slate-500"> ({f.note})</em>}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(pkg)}
                    className={`min-h-[46px] rounded-xl font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steelBright ${
                      on
                        ? 'bg-steel text-onAccentLight hover:bg-steelBright'
                        : pkg.popular
                          ? 'bg-amber text-onAccent hover:bg-amberBright'
                          : 'border border-steel text-white hover:bg-steel/15'
                    }`}
                  >
                    {on ? 'Added to bundle' : `Add ${pkg.name}`}
                  </button>
                </article>
              );
            })}
          </div>

          <div className="mt-8 grid gap-3 grid-cols-1 sm:grid-cols-3">
            {customQuoteItems.map((q) => (
              <div key={q.title} className="rounded-xl bg-abyss border border-slate-800 px-4 py-3">
                <p className="font-semibold">{q.title}</p>
                <p className="text-sm text-slate-400">{q.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WeberPilotSection />

      {/* Bundle builder */}
      <section className="border-y border-slate-800/60 bg-abyss px-6 sm:px-8 lg:px-14 py-16">
        <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-[1.2fr_1fr] items-start">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">Build your bundle</h2>
            <p className="text-slate-400 mb-5 max-w-xl">
              Add one social plan and, if you want Google covered too, Search &amp; Website. Switch families above to
              add from the other lane; your picks stay in the bundle.
            </p>
            <ol className="list-decimal pl-5 grid gap-2 text-slate-300">
              <li>Choose a social media tier for Facebook, Instagram and the rest of Meta.</li>
              <li>Add Search &amp; Website for Google Ads, a new site and SEO.</li>
              <li>{offer ? `Pick your billing. Paying 3 months ahead takes 10% off and 6 months ahead takes 20% off (offer ends ${OFFER_END_LABEL}).` : 'Pick your billing: monthly, 3 months or 6 months.'}</li>
            </ol>
          </div>

          <div className="rounded-2xl bg-surface border border-slate-800 p-6" aria-live="polite">
            <h3 className="font-display text-2xl font-bold mb-3">Your bundle</h3>
            {items.length ? (
              <div>
                {items.map((p) => {
                  const c = priceFor(p, months, offer);
                  return (
                    <div key={p.id} className="flex justify-between gap-3 py-2.5 border-b border-dashed border-slate-700">
                      <span>
                        {p.name}{' '}
                        <span className="text-xs text-slate-400">
                          {formatUsd(p.monthly)} × {months}
                          {c.discount ? ` − ${Math.round(c.discount * 100)}%` : ''}
                        </span>
                      </span>
                      <span className="whitespace-nowrap tabular-nums">{formatUsd(c.total)}</span>
                    </div>
                  );
                })}
                {saved > 0 && (
                  <>
                    <div className="flex justify-between gap-3 py-2.5 border-b border-dashed border-slate-700">
                      <span>Full price</span>
                      <s className="text-slate-500 tabular-nums">{formatUsd(totals.full)}</s>
                    </div>
                    <div className="flex justify-between gap-3 py-2.5 border-b border-dashed border-slate-700 text-success">
                      <span>You save</span>
                      <span className="tabular-nums">− {formatUsd(saved)}</span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <p className="text-slate-400 py-2">Nothing added yet. Tap &quot;Add&quot; on a plan above.</p>
            )}

            <div className="flex justify-between items-baseline gap-3 mt-4">
              <span className="text-slate-300">
                {months === 1 ? 'Total per month' : `Total for ${months} months, paid upfront`}
              </span>
              <b className="font-display text-3xl whitespace-nowrap">{formatUsd(totals.total)}</b>
            </div>
            {items.length > 0 && months > 1 && (
              <p className="text-xs text-slate-400 mt-1.5">
                Works out to {formatUsd(Math.round((totals.total / months) * 100) / 100)} a month.

              </p>
            )}

            <BundleRequestForm items={items} months={months} offer={offer} />
          </div>
        </div>
      </section>

      <CustomRequestForm />

      {/* Tawlki: included in every plan, or on its own for less than going direct */}
      <section className="px-6 sm:px-8 lg:px-14 pt-16" aria-labelledby="tawlki-heading">
        <div className="max-w-7xl mx-auto rounded-2xl bg-surface border border-slate-800 p-6 sm:p-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] items-center">
          <div>
            <h2 id="tawlki-heading" className="font-display text-2xl sm:text-3xl font-bold mb-3">
              Tawlki AI replies, included in every plan
            </h2>
            <p className="text-slate-400 max-w-2xl">
              Every package comes with a{' '}
              <a href={TAWLKI.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Tawlki</a>{' '}
              Pro account that answers your Facebook and Instagram comments and inbox automatically. We set it up once your
              first payment is confirmed. You connect your own accounts inside Tawlki.
            </p>
          </div>
          <div className="rounded-xl bg-abyss border border-slate-800 p-5">
            <p className="text-sm text-slate-400">Only want Tawlki?</p>
            <p className="font-display text-3xl font-bold mt-1">
              {formatUsd(TAWLKI.standaloneMonthly)}<span className="text-base font-normal text-slate-400"> / month</span>
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Through Webersol, instead of about {formatUsd(TAWLKI.directMonthly)} a month going direct. Pick &ldquo;Tawlki AI
              replies &amp; automation&rdquo; in the form above.
            </p>
          </div>
        </div>
      </section>

      <p className="px-6 sm:px-8 lg:px-14 pt-8 pb-16 max-w-7xl mx-auto text-sm text-slate-500">
        Prices in USD. Ad spend is paid by the client directly to Meta or Google.
      </p>
    </main>
  );
};
