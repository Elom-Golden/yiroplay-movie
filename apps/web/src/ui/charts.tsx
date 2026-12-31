/**
 * Graphiques SVG légers (sans bibliothèque), fidèles à la maquette :
 * courbes orange (#FF7A1A) et verte (#3AAA35), aire dégradée, grille discrète.
 * Chaque graphique porte un libellé accessible résumant les données.
 */
import { fmtNumber } from './dashboard';

export function LineChart({ series, labels, colors = ['#FF7A1A', '#3AAA35'], label, height = 190 }: { series: number[][]; labels: string[]; colors?: string[]; label: string; height?: number }) {
  const W = 780;
  const H = height;
  const pad = { l: 8, r: 8, t: 10, b: 26 };
  const max = Math.max(1, ...series.flat()) * 1.12;
  const n = Math.max(...series.map((s) => s.length));
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, n - 1);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      <defs>
        {colors.map((c, i) => (
          <linearGradient key={c} id={`lg-${i}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".28" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient>
        ))}
      </defs>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={pad.l} x2={W - pad.r} y1={y(max * g / 1.12)} y2={y(max * g / 1.12)} stroke="rgba(255,255,255,.07)" />)}
      {series.map((s, k) => {
        const pts = s.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
        return (
          <g key={k}>
            {k === 0 && <polygon points={`${x(0)},${H - pad.b} ${pts} ${x(s.length - 1)},${H - pad.b}`} fill={`url(#lg-${k})`} />}
            <polyline points={pts} fill="none" stroke={colors[k]} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })}
      {labels.map((l, i) => (
        <text key={l + i} x={pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, labels.length - 1)} y={H - 6} fill="#9A9186" fontSize="11" textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}>{l}</text>
      ))}
    </svg>
  );
}

export function Bars({ items, unit = '', color = '#FF7A1A' }: { items: { label: string; value: number; highlight?: boolean }[]; unit?: string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((i) => (
        <li key={i.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-[12.5px]">
          <span className="truncate text-sand">{i.label}</span>
          <span className="h-2 overflow-hidden rounded-full bg-white/7"><span className="block h-full rounded-full" style={{ width: `${(i.value / max) * 100}%`, background: i.highlight ? '#3AAA35' : color }} /></span>
          <b className="tabular-nums">{fmtNumber(i.value)}{unit}</b>
        </li>
      ))}
    </ul>
  );
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-4 text-[11.5px] text-sand">
      {items.map((i) => <span key={i.label} className="inline-flex items-center gap-1.5"><i className="inline-block h-[3px] w-3.5 rounded-full" style={{ background: i.color }} />{i.label}</span>)}
    </div>
  );
}
