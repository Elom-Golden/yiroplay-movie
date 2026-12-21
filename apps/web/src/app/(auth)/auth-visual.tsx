import Image from 'next/image';
import Link from 'next/link';
import { WORKS } from '@/data/catalog';
import { PosterArt } from '@/ui/primitives';
import { t } from '@/i18n/fr';

/** Panneau visuel des écrans d'authentification : signature « MOVIE » souscrite (validée le 21/12). */
export function AuthVisual() {
  const w = WORKS.find((x) => x.id === 'harmattan')!;
  return (
    <div className="relative hidden overflow-hidden lg:block">
      <PosterArt work={{ ...w, artStyle: 'sun' }} />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,13,22,.1),#0F0D16_98%)]" />
      <div className="absolute bottom-14 left-14 w-[440px]">
        <Link href="/" aria-label="Accueil"><Image src="/brand/logo-negatif.png" alt="YiroPlay" width={1200} height={570} className="h-16 w-auto" /></Link>
        <div className="ml-[150px] mt-1 text-base font-semibold tracking-[0.55em] text-green">MOVIE</div>
        <p className="mt-6 text-3xl font-extrabold leading-tight">{t.brand.tagline}</p>
      </div>
    </div>
  );
}
