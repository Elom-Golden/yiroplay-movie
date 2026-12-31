import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { Bell, LogOut, Search } from 'lucide-react';
import { readCountry, readState } from '@/services/session';
import { listNotices } from '@/services/notifications';
import { logout } from '@/app/actions';
import { t } from '@/i18n/fr';
import { ButtonLink } from './primitives';
import { getSettings } from '@/services/settings';
import { CountrySelect, MobileTabBar, NavLinks } from './chrome-client';

/** Bandeau permanent « Version de démonstration » + pays simulé (Q29, Q36). */
export function DemoBanner() {
  return (
    <div role="note" className="relative z-50 flex h-7 items-center gap-2.5 border-b border-ember/25 bg-[linear-gradient(90deg,rgba(255,122,26,.16),rgba(255,122,26,.06))] px-4 text-[11px] font-semibold text-amber sm:px-5">
      <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
      <span className="hidden sm:inline">{t.demo.banner}</span>
      <span className="whitespace-nowrap sm:hidden">{t.demo.bannerShort}</span>
      <Suspense fallback={<span className="ml-auto text-sand">{t.demo.country} : …</span>}>
        <CountryFromCookie />
      </Suspense>
    </div>
  );
}

async function CountryFromCookie() {
  const [country, { markets }] = await Promise.all([readCountry(), getSettings()]);
  return <CountrySelect country={country} closed={markets.closed} />;
}

export function Logo({ compactOnMobile = true }: { compactOnMobile?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-3">
      <span className="sr-only">Yiroplay</span>
      {compactOnMobile && <Image src="/brand/symbole-negatif.png" alt="" width={28} height={28} className="h-7 w-auto sm:hidden" priority />}
      <Image src="/brand/logo-negatif.png" alt="" width={1200} height={570} className={compactOnMobile ? 'hidden h-[34px] w-auto sm:block' : 'h-[34px] w-auto'} sizes="72px" priority />
      <span className="border-l border-white/30 pl-3 text-[11px] font-light tracking-[0.42em] text-sand max-sm:border-0 max-sm:pl-0 max-sm:font-semibold max-sm:text-ivory">{t.brand.signature}</span>
      <span className="sr-only">, accueil</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/7 bg-night-2/55 backdrop-blur-md">
      <DemoBanner />
      <div className="flex h-[58px] items-center gap-5 px-5 sm:px-10 lg:h-[68px] lg:px-6 xl:px-16 2xl:gap-7">
        <Logo />
        <NavLinks />
        <div className="ml-auto flex items-center gap-3">
          <Link href="/recherche" className="hidden h-[38px] w-[230px] items-center gap-2.5 rounded-full border border-line-2 bg-white/4 px-4 text-[13px] text-taupe hover:border-white/30 min-[1440px]:flex">
            <Search className="size-4" aria-hidden="true" /> <span className="sr-only">{t.nav.search} : </span>{t.nav.searchPlaceholder}
          </Link>
          <Link href="/recherche" aria-label={t.nav.search} className="flex size-9 items-center justify-center rounded-full border border-line-2 bg-white/4 min-[1440px]:hidden"><Search className="size-4" /></Link>
          <Suspense fallback={<span className="size-[38px] rounded-full bg-white/8" />}>
            <AccountArea />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AccountArea() {
  const s = await readState();
  if (!s) {
    return (
      <>
        <ButtonLink href="/connexion" variant="ghost" size="sm" className="max-sm:hidden">{t.nav.login}</ButtonLink>
        <ButtonLink href="/inscription" size="sm" className="max-sm:hidden">{t.nav.signup}</ButtonLink>
      </>
    );
  }
  const unread = (await listNotices()).filter((n) => !n.read).length;
  const initials = s.name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
  const space = s.role === 'producer' ? { href: '/pro', label: 'Espace producteur' } : s.role === 'admin' ? { href: '/admin', label: 'Administration' } : null;
  return (
    <>
      {space && <ButtonLink href={space.href} variant="secondary" size="sm" className="max-md:hidden lg:max-xl:hidden">{space.label}</ButtonLink>}
      <Link href="/notifications" className="relative flex size-9 items-center justify-center rounded-full border border-line-2 bg-white/4 hover:bg-white/10 sm:size-[38px]" aria-label={unread ? `${t.nav.notifications} : ${unread} non lue${unread > 1 ? 's' : ''}` : t.nav.notifications}>
        <Bell className="size-4" aria-hidden="true" />{unread > 0 && <span className="absolute right-2 top-1.5 size-2 rounded-full bg-ember ring-2 ring-night-2" />}
      </Link>
      <Link href="/compte" className="flex size-[38px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF9A3D,#6B1F3A)] text-sm font-extrabold text-white"><span aria-hidden="true">{initials}</span><span className="sr-only">{t.nav.profile} : {s.name}</span></Link>
      <form action={logout} className="hidden lg:block">
        <button type="submit" aria-label={t.nav.logout} title={t.nav.logout} className="flex size-[38px] items-center justify-center rounded-full text-taupe hover:text-ivory"><LogOut className="size-4" /></button>
      </form>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line px-5 pb-28 pt-10 text-[12px] text-taupe sm:px-10 lg:px-16 lg:pb-12">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Image src="/brand/logo-negatif.png" alt="Yiroplay" width={1200} height={570} sizes="50px" className="h-6 w-auto opacity-80" />
        <span className="font-semibold text-amber">{t.footer.prototype}</span>
        <span>{t.footer.legal}</span>
        <span className="ml-auto">© 2026 Yiroplay Movie</span>
      </div>
    </footer>
  );
}

export { MobileTabBar };
