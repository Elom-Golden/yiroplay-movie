import Image from 'next/image';
import { ButtonLink } from '@/ui/primitives';

export default function NotFound() {
  return (
    <main id="contenu" className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="motif absolute inset-0 opacity-[.05]" aria-hidden="true" />
      <Image src="/brand/logo-negatif.png" alt="Yiroplay" width={1200} height={570} className="relative h-10 w-auto" />
      <p className="kicker relative mt-8 text-amber">Erreur 404</p>
      <h1 className="relative mt-2 text-3xl font-extrabold sm:text-4xl">Page introuvable</h1>
      <p className="relative mt-2 max-w-md text-sand">Cette œuvre ou cette page n’existe pas, ou n’est plus disponible dans le catalogue.</p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Retour à l’accueil</ButtonLink>
        <ButtonLink href="/catalogue" variant="secondary">Explorer le catalogue</ButtonLink>
      </div>
    </main>
  );
}
