import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { X } from 'lucide-react';
import { allowGenre, resetTastes, saveTastes } from '@/app/gouts';
import { SaveForm } from '@/app/admin/save-form';
import { isAvailableIn } from '@/domain/access';
import type { Work } from '@/domain/types';
import { listWorks } from '@/services/catalog';
import { taxonomy } from '@/services/settings';
import { readTastes } from '@/services/taste';
import { Loading, PageTitle } from '@/ui/checkout';
import { Button, PosterArt } from '@/ui/primitives';
import { PickLimit } from './pick-limit';

export const metadata: Metadata = { title: 'Mes goûts' };

export default function TastesPage() {
  return (
    <div className="mx-auto max-w-[860px] px-5 pt-8 sm:px-10">
      <PageTitle title="Mes goûts et mes langues" back={{ href: '/compte', label: 'Retour au compte' }} />
      <p className="mb-6 max-w-[620px] text-[14.5px] text-sand">Vos réponses règlent la rangée « Pour vous » de l’accueil et la page Ce soir. Rien n’est obligatoire.</p>
      <Suspense fallback={<Loading className="h-96" />}><TasteForms /></Suspense>
    </div>
  );
}

/** Une sélection variée : la plus populaire de chaque genre principal, puis les plus populaires. */
function suggestions(works: Work[], picked: string[]): Work[] {
  const genres = new Set<string>();
  const varied = works.filter((w) => !genres.has(w.genres[0]) && genres.add(w.genres[0]));
  const kept = works.filter((w) => picked.includes(w.id));
  return [...new Set([...kept, ...varied, ...works])].slice(0, 12);
}

const CHIP = 'flex h-10 cursor-pointer items-center rounded-full border border-line-2 bg-white/3 px-4 text-sm font-semibold text-sand hover:text-ivory has-[:checked]:border-ember has-[:checked]:bg-ember/12 has-[:checked]:text-ivory has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-amber';

async function TasteForms() {
  const [{ input, signedIn }, works, { languages }] = await Promise.all([readTastes(), listWorks(), taxonomy()]);
  if (!signedIn) redirect('/connexion?suite=/compte/gouts');
  const { tastes } = input;
  return (
    <>
      <SaveForm action={saveTastes}>
        <fieldset>
          <legend className="text-[17px] font-bold">Les langues que vous comprenez</legend>
          <p className="mb-3 mt-1 text-[13px] text-taupe">Nous écartons les œuvres sans audio ni sous-titres dans ces langues. Sans choix, toutes restent proposées.</p>
          <div className="flex flex-wrap gap-2.5">
            {languages.map((l) => <label key={l} className={CHIP}><input type="checkbox" name="language" value={l} defaultChecked={tastes.languages.includes(l)} className="sr-only" />{l}</label>)}
          </div>
        </fieldset>
        <PickLimit max={3} legend="Trois œuvres qui vous attirent">
          {suggestions(works.filter((w) => isAvailableIn(w, input.country)), tastes.picks).map((w) => (
            <label key={w.id} className="group relative block aspect-[2/3] cursor-pointer overflow-hidden rounded-card has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-amber has-[:disabled]:cursor-not-allowed">
              <input type="checkbox" name="pick" value={w.id} defaultChecked={tastes.picks.includes(w.id)} className="peer sr-only" />
              <PosterArt work={w} />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.9),rgba(10,8,16,0)_60%)]" />
              <span className="absolute inset-x-2.5 bottom-2.5 text-[13px] font-extrabold leading-tight">{w.title}<span className="block text-[11px] font-medium text-sand">{w.genres[0]}</span></span>
              <span className="pointer-events-none absolute inset-0 rounded-card peer-checked:ring-3 peer-checked:ring-inset peer-checked:ring-ember" />
              <span aria-hidden="true" className="absolute right-2 top-2 hidden size-6 items-center justify-center rounded-full bg-ember text-sm font-black text-ink peer-checked:flex">✓</span>
            </label>
          ))}
        </PickLimit>
        <Button type="submit" className="mt-6">Enregistrer mes goûts</Button>
      </SaveForm>

      {tastes.less.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[17px] font-bold">Genres que vous voulez moins voir</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {tastes.less.map((g) => (
              <SaveForm key={g} action={allowGenre} compact>
                <input type="hidden" name="genre" value={g} />
                <button className="flex h-10 items-center gap-2 rounded-full border border-line-2 px-4 text-sm font-semibold text-sand hover:text-ivory">{g}<X className="size-4" aria-hidden="true" /><span className="sr-only">, proposer à nouveau</span></button>
              </SaveForm>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10 rounded-panel border border-line bg-white/4 p-5">
        <h2 className="text-[17px] font-bold">Comment vos propositions sont choisies</h2>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-sand marker:text-taupe">
          <li>Nous partons de vos langues, de vos trois œuvres, de vos J’aime et J’adore, de Ma liste et des œuvres que vous terminez.</li>
          <li>Une proposition sur cinq est une œuvre encore peu vue.</li>
          <li>La raison est écrite sous chaque affiche. Personne ne peut payer pour y figurer.</li>
        </ul>
        <SaveForm action={resetTastes} className="mt-4">
          <Button type="submit" variant="secondary" size="sm">Remettre mes goûts à zéro</Button>
          <p className="mt-2 text-[12px] text-taupe">Ma liste, votre historique et vos réactions sont conservés, mais ne comptent plus dans les propositions.</p>
        </SaveForm>
      </section>
    </>
  );
}
