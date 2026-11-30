import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  DM_Sans,
  Noto_Sans_Tamil,
  Noto_Serif_Tamil,
} from 'next/font/google';
import { I18nProvider } from '../lib/i18n';
import { NavigationProvider } from '../lib/navigation/NavigationContext';
import { StoreProvider } from '../data/services/storeContext';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const notoTamilSerif = Noto_Serif_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600'],
  variable: '--font-noto-tamil',
  display: 'swap',
});

const notoTamilSans = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-tamil',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OliVagai (ஒலிவகை) — Voice-First AI Business Co-Pilot',
  description:
    'Voice-first AI business co-pilot for India’s kirana stores, neighbourhood retailers, and small shop owners.',
  icons: {
    icon: '/brand/olivagai-emblem.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${notoTamilSerif.variable} ${notoTamilSans.variable}`}
    >
      <body>
        <I18nProvider>
          <NavigationProvider>
            <StoreProvider>{children}</StoreProvider>
          </NavigationProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
