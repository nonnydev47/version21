import { Playfair_Display, Inter, Instrument_Sans } from 'next/font/google';

export const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700'],
  style: ['italic'],
  variable: '--font-playfair',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['800'],
  display: 'swap',
});

export const instrument = Instrument_Sans({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-instrument',
  display: 'swap',
});
