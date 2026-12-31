'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useOptimistic, useTransition } from 'react';
import { Bookmark, ChevronDown, Compass, House, MapPin, Search, User } from 'lucide-react';
import { setCountry } from '@/app/actions';
import { MARKET_REGIONS } from '@/domain/markets';
import { COUNTRIES } from '@/data/reference';
import type { MarketCode } from '@/domain/types';
import { t } from '@/i18n/fr';
import { cn } from './primitives';

const LINKS = [
  { href: '/', label: t.nav.home, exact: true },
  { href: '/catalogue?type=film', label: t.nav.films, match: 'type=film' },
  { href: '/catalogue?type=serie', label: t.nav.series, match: 'type=serie' },
  { href: '/catalogue?type=documentaire', label: t.nav.docs, match: 'type=documentaire' },
  { href: '/explorer', label: t.nav.explore, short: t.nav.exploreShort },
  { href: '/ma-liste', label: t.nav.myList },
];

/** L'adresse n'est connue qu'à la requête sur certaines pages : la navigation s'affiche d'abord sans élément actif. */
function WithPath({ view: View }: { view: React.ComponentType<{ path: string }> }) {
  return <Suspense fallback={<View path="" />}><Located view={View} /></Suspense>;
}
function Located({ view: View }: { view: React.ComponentType<{ path: string }> }) { return <View path={usePathname()} />; }

export const NavLinks = () => <WithPath view={NavLinksView} />;
export const MobileTabBar = () => <WithPath view={MobileTabBarView} />;

function NavLinksView({ path }: { path: string }) {
  return (
    <nav aria-label="Navigation principale" className="hidden items-center gap-3.5 whitespace-nowrap lg:flex xl:gap-5 2xl:gap-7">
      {LINKS.map((l) => {
        const base = l.href.split('?')[0];
        const on = l.exact ? path === '/' : path.startsWith(base) && base !== '/catalogue';
        return (
          <Link key={l.href} href={l.href} aria-current={on ? 'page' : undefined}
            className={cn('relative py-6 text-sm transition-colors', on ? 'font-bold text-ivory after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-ember' : 'font-medium text-sand hover:text-ivory')}>
            {l.short ? <><span className="xl:hidden">{l.short}</span><span className="max-xl:hidden">{l.label}</span></> : l.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileTabBarView({ path }: { path: string }) {
  const items = [
    { href: '/', label: t.nav.home, Icon: House, on: path === '/' },
    { href: '/explorer', label: t.nav.exploreShort, Icon: Compass, on: path.startsWith('/explorer') || path.startsWith('/catalogue') },
    { href: '/recherche', label: t.nav.search, Icon: Search, on: path.startsWith('/recherche') },
    { href: '/ma-liste', label: t.nav.myList, Icon: Bookmark, on: path.startsWith('/ma-liste') },
    { href: '/compte', label: t.nav.profile, Icon: User, on: path.startsWith('/compte') || path.startsWith('/connexion') },
  ];
  return (
    <nav aria-label="Navigation" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/8 bg-night-2/92 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2.5 backdrop-blur-md lg:hidden">
      {items.map(({ href, label, Icon, on }) => (
        <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={cn('flex flex-1 flex-col items-center gap-1 text-[10.5px] font-semibold', on ? 'text-ember' : 'text-taupe')}>
          <Icon className="size-[21px]" strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function CountrySelect({ country, closed }: { country: MarketCode; closed: MarketCode[] }) {
  // Appel direct plutôt qu'un envoi du formulaire : React viderait la liste après l'envoi et elle afficherait l'ancien pays.
  const [shown, setShown] = useOptimistic(country);
  const [, start] = useTransition();
  const pick = (code: string) => start(async () => {
    setShown(code as MarketCode);
    const data = new FormData();
    data.set('country', code);
    await setCountry(data);
  });
  return (
    <form action={setCountry} className="relative ml-auto flex items-center gap-1.5 text-sand">
      <MapPin className="size-3.5" aria-hidden="true" />
      <label htmlFor="sim-country" className="max-sm:sr-only">{t.demo.country} :</label>
      <span className="relative">
        <select id="sim-country" name="country" value={shown} onChange={(e) => pick(e.target.value)}
          className="cursor-pointer appearance-none bg-transparent pr-4 font-bold text-ivory field-sizing-content max-sm:max-w-[40vw]">
          {MARKET_REGIONS.map((r) => (
            <optgroup key={r.label} label={r.label} className="bg-surface text-taupe">
              {r.countries.map((c) => { const shut = c !== shown && closed.includes(c); return <option key={c} value={c} disabled={shut} className="bg-surface text-ivory">{COUNTRIES[c].name}{shut && ' (fermé)'}</option>; })}
            </optgroup>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3 -translate-y-1/2" aria-hidden="true" />
      </span>
      <noscript><button type="submit" className="underline">OK</button></noscript>
    </form>
  );
}
