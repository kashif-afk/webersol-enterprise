'use client';

import React, { useSyncExternalStore } from 'react';
import { Check, Gift } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { WEBERPILOT, formatUsd, isWeberPilotLaunch } from '@/lib/packages';

// Like the offer on the packages above: the static build assumes the launch prices, the browser corrects it after the end date.
const subscribeNoop = () => () => {};
const useLaunch = () => useSyncExternalStore(subscribeNoop, () => isWeberPilotLaunch(), () => true);

export const WeberPilotSection = () => {
  const launch = useLaunch();
  const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steelBright';
  return (
    <section id="weberpilot" className="px-6 sm:px-8 lg:px-14 py-16 scroll-mt-24" aria-labelledby="weberpilot-heading">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <h2 id="weberpilot-heading" className="font-display text-3xl sm:text-4xl font-bold mb-4">
            WeberPilot: your business emails on autopilot
          </h2>
          <p className="text-slate-400 max-w-2xl">
            An AI dashboard that finds new businesses, emails them, reads the replies and writes the answers. You approve, it
            sends. The reels, demo websites and audit reports are made on our machines and included.
          </p>
          {launch && (
            <a
              href="/weberpilot/?pay=6#plans"
              className={`mt-6 flex items-start gap-3 max-w-2xl rounded-xl border border-amber/50 bg-amber/10 px-5 py-4 text-sm hover:bg-amber/15 transition-colors ${focus}`}
            >
              <Gift className="w-5 h-5 shrink-0 text-amberBright mt-0.5" aria-hidden />
              <span>
                <b className="text-amberBright">Christmas &amp; New Year offer:</b> pay 6 months upfront and save{' '}
                {Math.round(WEBERPILOT.sixMonthDiscount * 100)}%. Tawlki for 6 months and one promo video included. Ends 31 January.
              </span>
            </a>
          )}
        </Reveal>
        <div className="mt-10 grid gap-6 grid-cols-1 md:grid-cols-3">
          {WEBERPILOT.plans.map((p) => (
            <article
              key={p.id}
              className={`flex flex-col rounded-2xl bg-surface border p-6 ${p.popular ? 'border-amber' : 'border-slate-800'}`}
            >
              <h3 className="font-display text-xl font-bold">{p.id}</h3>
              <p className="mt-3">
                <span className="text-4xl font-bold tabular-nums">{formatUsd(launch ? p.price : p.next)}</span>
                <span className="text-slate-400"> / month</span>
              </p>
              {launch && (
                <p className="mt-1.5 text-sm text-amberBright">Launch price until 31 January, then {formatUsd(p.next)}</p>
              )}
              <ul className="mt-5 mb-6 space-y-2.5 text-sm text-slate-300">
                {p.lines.map((l) => (
                  <li key={l} className="flex gap-2.5">
                    <Check className="w-4 h-4 shrink-0 text-success mt-0.5" aria-hidden />
                    {l}
                  </li>
                ))}
              </ul>
              <a
                href={`/weberpilot/?plan=${p.id.toLowerCase()}#order`}
                className={`mt-auto min-h-[48px] grid place-items-center rounded-xl font-semibold transition-colors ${
                  p.popular ? 'bg-amber hover:bg-amberBright text-onAccent' : 'border border-steel hover:bg-steel/15'
                } ${focus}`}
              >
                Choose {p.id}
              </a>
            </article>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate-400">
          No setup fee.{' '}
          <a href="/weberpilot/" className={`font-semibold text-steelBright underline underline-offset-4 ${focus}`}>
            See everything WeberPilot does
          </a>
        </p>
      </div>
    </section>
  );
};
