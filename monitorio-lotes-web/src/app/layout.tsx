import type { Metadata, Viewport } from 'next';
import { AppShell } from '@lib/layout/app-shell';
import { geistMono, geistSans } from './fonts';
import { clsx } from 'clsx';
import { MonitoringInfoSheetHost } from '@/app/monitoring/panel/MonitoringInfoSheetHost';
import { SerwistProvider } from './serwist';
import StoreProvider from '@/lib/store/provider/StoreProvider';
import DatabaseInitializerLoader from '@/lib/database/components/DatabaseInitializerLoader';
import SyncDatabaseLoader from '@/lib/data/components/SyncDatabaseLoader';
import GlobalComponentsLoader from '@/lib/global/GlobalComponentsLoader';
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
      className={clsx(
        geistSans.variable,
        geistMono.variable,
        'h-full antialiased',
      )}
    >
      <body className={'min-h-full flex flex-col'}>
        <SerwistProvider swUrl={'/sw.js'}>

          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>

          <GlobalComponentsLoader />
          <MonitoringInfoSheetHost />
          <DatabaseInitializerLoader>
            <SyncDatabaseLoader />
          </DatabaseInitializerLoader>
        </SerwistProvider>
      </body>
    </html>
  );
}
