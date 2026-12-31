import { DemoBanner } from '@/ui/chrome';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBanner />
      <main id="contenu" className="min-h-[calc(100dvh-28px)]">{children}</main>
    </>
  );
}
