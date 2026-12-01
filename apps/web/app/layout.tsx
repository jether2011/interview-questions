import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JInterview Lab — Learning Roadmap',
  description:
    'Guided interview rehearsal system for senior backend, distributed systems, system design, and AI engineering preparation.',
  icons: {
    icon: [
      { url: '/assets/brand/favicon.ico', sizes: 'any' },
      { url: '/assets/brand/favicon-32.png', type: 'image/png', sizes: '32x32' }
    ]
  }
};

const themeInit = `(function(){try{var requested=new URLSearchParams(location.search).get('theme');document.documentElement.dataset.theme=(requested==='light'||requested==='dark')?requested:(localStorage.getItem('jinterview-theme-v1')||'dark')}catch(_){document.documentElement.dataset.theme='dark'}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link rel="preload" href="/assets/fonts/Inter-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/SpaceGrotesk-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/assets/app.css" />
        <link rel="stylesheet" href="/assets/redesign.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
