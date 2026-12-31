'use client';
import { useRef, useState, type ReactNode } from 'react';

/** Groupe de cases à cocher limité : au maximum atteint, les autres sont désactivées. */
export function PickLimit({ max, legend, children }: { max: number; legend: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const update = () => {
    const all = [...(box.current?.querySelectorAll<HTMLInputElement>('input[type=checkbox]') ?? [])];
    const n = all.filter((i) => i.checked).length;
    for (const i of all) i.disabled = n >= max && !i.checked;
    setCount(n);
  };
  return (
    <fieldset className="mt-9" onChange={update}>
      <legend className="text-[17px] font-bold">{legend}</legend>
      <p className="mb-3 mt-1 text-[13px] text-taupe" role="status">{count === null ? `Choisissez-en ${max} au plus.` : `${count} sur ${max} choisie${count > 1 ? 's' : ''}.`}</p>
      <div ref={box} className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">{children}</div>
    </fieldset>
  );
}
