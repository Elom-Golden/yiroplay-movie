'use client';
/** Budget data : réglage et compteur gardés sur l'appareil (localStorage), jamais envoyés au serveur. */
import { useSyncExternalStore } from 'react';
import { formatBytes, LIMIT_CHOICES, monthKey, NO_BUDGET, type BudgetPeriod, type DataBudget } from '@/domain/data-budget';
import { t } from '@/i18n/fr';
import { Button, cn } from './primitives';

const KEY = 'yp_data';
const SESSION_KEY = 'yp_data_seance';
const SESSION_GAP_MS = 3_600_000; // une heure sans vidéo : nouvelle séance (les épisodes enchaînés comptent ensemble)
const CHANGED = 'yp-data';

interface Stored extends DataBudget { month: string; bytes: number }
const EMPTY: Stored = { ...NO_BUDGET, month: '', bytes: 0 };

function parse(raw: string | null): Stored {
  if (!raw) return EMPTY; // rendu serveur ou premier usage
  try {
    const s = { ...EMPTY, ...JSON.parse(raw ?? '{}') } as Stored;
    return s.month === monthKey(new Date()) ? s : { ...s, month: monthKey(new Date()), bytes: 0 };
  } catch { return EMPTY; }
}
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
function write(s: Stored) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); window.dispatchEvent(new Event(CHANGED)); } catch { /* stockage refusé : pas de budget mémorisé */ }
}

export const readBudget = (): Stored => parse(read());
export const saveBudget = (b: DataBudget) => write({ ...readBudget(), ...b });

export function sessionBytes(): number {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? '{}') as { bytes?: number; at?: number };
    return Date.now() - (s.at ?? 0) < SESSION_GAP_MS ? s.bytes ?? 0 : 0;
  } catch { return 0; }
}

/** Ajoute des octets reçus aux compteurs de la séance et du mois. */
export function countBytes(n: number) {
  const bytes = sessionBytes() + n;
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ bytes, at: Date.now() })); } catch { /* stockage refusé */ }
  const s = readBudget();
  write({ ...s, month: monthKey(new Date()), bytes: s.bytes + n });
}

/** Octets restants avant la limite ; null sans limite. */
export function remainingBytes(): number | null {
  const b = readBudget();
  return b.limitMo === null ? null : b.limitMo * 1e6 - (b.period === 'month' ? b.bytes : sessionBytes());
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGED, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(CHANGED, cb); window.removeEventListener('storage', cb); };
}
export function useBudget(): Stored { return parse(useSyncExternalStore(subscribe, read, () => null)); }

const limitLabel = (mo: number) => formatBytes(mo * 1e6);

export function BudgetPicker({ compact = false }: { compact?: boolean }) {
  const b = useBudget();
  const chip = (on: boolean) => cn('rounded-full border px-3.5 font-semibold', compact ? 'py-1 text-[12px]' : 'py-2 text-[13px]', on ? 'border-ember bg-ember/14 text-ivory' : 'border-line-2 text-sand hover:bg-white/8');
  const setPeriod = (period: BudgetPeriod) => saveBudget({ period, limitMo: b.limitMo === null ? null : LIMIT_CHOICES[period][1] });
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t.data.title} className="flex flex-wrap gap-2">
        {(['session', 'month'] as const).map((p) => <button key={p} type="button" aria-pressed={b.period === p} onClick={() => setPeriod(p)} className={chip(b.period === p)}>{t.data[p]}</button>)}
      </div>
      <div role="group" aria-label={t.data.limit} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={b.limitMo === null} onClick={() => saveBudget({ period: b.period, limitMo: null })} className={chip(b.limitMo === null)}>{t.data.none}</button>
        {LIMIT_CHOICES[b.period].map((mo) => <button key={mo} type="button" aria-pressed={b.limitMo === mo} onClick={() => saveBudget({ period: b.period, limitMo: mo })} className={chip(b.limitMo === mo)}>{limitLabel(mo)}</button>)}
      </div>
    </div>
  );
}

export function MonthUsage() {
  const b = useBudget();
  const limit = b.period === 'month' && b.limitMo ? b.limitMo * 1e6 : null;
  return (
    <div className="rounded-panel border border-line bg-white/4 p-5">
      <p className="text-[13px] text-taupe">{t.data.used}</p>
      <p className="mt-1 text-3xl font-black" data-testid="data-mois">{formatBytes(b.bytes)}{limit && <span className="text-base font-semibold text-taupe"> / {formatBytes(limit)}</span>}</p>
      {limit && <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white/15"><span className="block h-full bg-green" style={{ width: `${Math.min(100, (b.bytes / limit) * 100)}%` }} /></span>}
      {b.bytes > 0 && <Button type="button" variant="ghost" size="xs" className="-ml-3 mt-3 text-sand" onClick={() => write({ ...readBudget(), bytes: 0 })}>{t.data.reset}</Button>}
    </div>
  );
}
