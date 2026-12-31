import { MobileTabBar, SiteFooter, SiteHeader } from '@/ui/chrome';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
      <MobileTabBar />
    </>
  );
}
