import { MARKET_REGIONS } from '@/domain/markets';
import { COUNTRIES } from '@/data/reference';

export const CHIP = 'inline-flex h-9 cursor-pointer select-none items-center gap-2 rounded-full border border-line-2 px-3.5 text-[12.5px] font-semibold text-sand hover:text-ivory has-checked:border-ember has-checked:bg-ember/12 has-checked:text-ivory has-focus-visible:outline-3 has-focus-visible:outline-amber';

/** Cases à cocher des pays, groupées par région (champ « countries »). */
export function CountryPicker({ selected }: { selected: string[] }) {
  return (
    <div className="flex flex-col gap-3">
      {MARKET_REGIONS.map((r) => (
        <div key={r.label} role="group" aria-label={r.label}>
          <p className="mb-1.5 text-[11.5px] text-taupe">{r.label}</p>
          <div className="flex flex-wrap gap-1.5">
            {r.countries.map((c) => <label key={c} className={CHIP}><input type="checkbox" name="countries" value={c} defaultChecked={selected.includes(c)} className="accent-ember" />{COUNTRIES[c].name}</label>)}
          </div>
        </div>
      ))}
    </div>
  );
}
