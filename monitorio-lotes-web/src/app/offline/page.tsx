import { Metadata } from 'next';
import RetryButton from './components/RetryButton';

export const metadata: Metadata = {
  title: 'Sin conexion',
};

export default function OfflinePage() {
  return (
    <main className={'flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center'}>
      <h1 className={'text-2xl font-bold'}>
        Sin conexión
      </h1>

      <p>
        No pudimos conectarnos a Internet.
        Comprobá tu conexión e intentá nuevamente.
      </p>

      <RetryButton />
    </main>
  );
}
