import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Montserrat : police du logotype YiroPlay (ADR 0001), licence SIL OFL, auto-hébergée.
const montserrat = localFont({
  src: [
    { path: './fonts/Montserrat[wght].ttf', weight: '100 900', style: 'normal' },
    { path: './fonts/Montserrat-Italic[wght].ttf', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Yiroplay Movie — démonstration', template: '%s · Yiroplay Movie (démo)' },
  description: 'Démonstration de Yiroplay Movie, plateforme de streaming dédiée au cinéma africain. Contenus, prix et paiements fictifs.',
  // Démonstration publique non indexée (décision Q36).
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  icons: { icon: '/brand/symbole-negatif.png' },
};

export const viewport: Viewport = { themeColor: '#0F0D16', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={montserrat.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
