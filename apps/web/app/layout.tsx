import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JInterview Lab — Learning Roadmap',
  description:
    'Guided interview rehearsal system for senior backend, distributed systems, system design, and AI engineering preparation.',
  icons: {
    icon: [
      { url: '/brand/favicon.ico', sizes: 'any' },
      { url: '/brand/favicon-32.png', type: 'image/png', sizes: '32x32' }
    ]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
