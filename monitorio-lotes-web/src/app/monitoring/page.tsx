import type { Metadata } from 'next';
import { MonitoringList } from './components/MonitoringList';

export const metadata: Metadata = {
  title: 'Monitoreos',
};

export default function MonitoringPage() {
  return (
    <div className={'space-y-6'}>
      <div>
        <h2 className={'text-lg font-semibold tracking-tight text-slate-900'}>
          Pendientes de sincronización
        </h2>

        <p className={'mt-1 max-w-2xl text-sm text-slate-500'}>
          Los monitoreos guardados en este dispositivo aparecen aquí hasta que
          se suban al servidor. Toca uno para ver su información completa.
        </p>
      </div>

      <MonitoringList />
    </div>
  );
}
