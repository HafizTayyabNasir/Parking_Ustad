import type { Metadata, Viewport } from 'next';
import { Rajdhani, Russo_One } from 'next/font/google';
import './globals.css';

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-rajdhani',
  display: 'swap',
});

const russoOne = Russo_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-russo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Parking Ustad',
  description:
    'Parking Ustad is a 3D car parking game that runs in the browser on phone and PC. Pick a sedan, big SUV, Chinese crossover, Japanese hybrid, kei car or pickup and park it in the glowing spot across day, sunset, night, and Tokyo Free Roam.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Parking Ustad',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#0c0f14',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${rajdhani.variable} ${russoOne.variable}`}>
      <body>{children}</body>
    </html>
  );
}
