import type { Metadata } from 'next';
import ClientMap from './components/ClientMapLoader';

export const metadata: Metadata = {
  title: 'Mapa',
};

export default function MapPage() {
  return (
    <main className={'size-full'}>
      <ClientMap />
    </main>
  );
}
