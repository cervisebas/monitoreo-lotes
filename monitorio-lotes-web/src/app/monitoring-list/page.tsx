'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { StatusMessage } from '@/lib/components';
import { parseLoteId } from '@/lib/utils/parseLoteId';
import { MonitoringList } from '../monitoring/components/MonitoringList';

const cardClassName =
  'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';

const linkButtonClassName =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';

function MonitoringListContent() {
  const params = useSearchParams();

  const loteId = parseLoteId(
    params.getAll('loteId').length
      ? params.getAll('loteId')
      : params.getAll('idLote'),
  );

  return (
    <div className={'space-y-6'}>
      {loteId === null ? (
        <section className={cardClassName}>
          <StatusMessage
            variant={'warning'}
            title={'Lote no válido'}
            description={'El enlace no incluye un id de lote válido.'}
            size={'lg'}
          />

          <div className={'mt-6 flex justify-center'}>
            <Link href={'/map'} className={linkButtonClassName}>
              Volver al mapa
            </Link>
          </div>
        </section>
      ) : (
        <MonitoringList loteId={loteId} />
      )}
    </div>
  );
}

export default function MonitoringListPage() {
  return (
    <Suspense fallback={<div>Cargando monitoreos...</div>}>
      <MonitoringListContent />
    </Suspense>
  );
}
