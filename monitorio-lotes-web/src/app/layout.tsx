import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AppShell } from '@/layout/app-shell';
import '@fortawesome/fontawesome-svg-core/styles.css';
import '@/lib/fontawesome';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Monitorio Lotes',
    template: '%s · Monitorio Lotes',
  },
  description: 'Navegación mobile first con barra lateral',
};

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f8fafc',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={'es'}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={'min-h-full flex flex-col'}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
