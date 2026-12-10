import type { Metadata, Viewport } from 'next';
import { AppShell } from '@lib/layout/app-shell';
import StoreProvider from '@/lib/store/provider/StoreProvider';
import { geistMono, geistSans } from './fonts';
import { clsx } from 'clsx';
import '@fortawesome/fontawesome-svg-core/styles.css';
import '@/lib/fontawesome';
import './globals.css';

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
      className={
        clsx(
          geistSans.variable,
          geistMono.variable,
          'h-full antialiased',
        )
      }
    >
      <body className={'min-h-full flex flex-col'}>
        <StoreProvider>
          <AppShell>
            {children}
          </AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
