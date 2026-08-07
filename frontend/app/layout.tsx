import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  title: 'URL Shortener',
  description: 'Put in a link — get a shorter one.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // canvas is painted on both layers: <html> fills the viewport, <body> shields
    // the content box from browser dark-mode repaints
    <html lang="en" className={`${sans.variable} ${mono.variable} bg-canvas`}>
      <body className="bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
