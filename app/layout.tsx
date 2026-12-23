import type { Metadata, Viewport } from 'next';
import { Anek_Devanagari, Anek_Latin, JetBrains_Mono } from 'next/font/google';
import Scroll from '@/components/Scroll';
import './globals.css';

// Anek is drawn as one design across scripts, so both spellings of the name match.
const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display' });
const nepali = Anek_Devanagari({ subsets: ['devanagari'], axes: ['wdth'], variable: '--font-nepali' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL('https://anuragnepal.com.np'),
  authors: [{ name: 'Anurag Nepal' }],
  // Raise the number when a logo or share image changes, so caches fetch the new one.
  icons: { icon: '/favicon.svg?v=2', apple: '/apple-touch-icon.png?v=2' },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = { themeColor: '#13212e' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${nepali.variable} ${mono.variable}`}>
      <body><Scroll />{children}</body>
    </html>
  );
}
