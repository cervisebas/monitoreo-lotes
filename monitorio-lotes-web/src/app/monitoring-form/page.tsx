'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import { parseLoteId } from '@/lib/utils/parseLoteId';
import { MonitoringForm } from './components/MonitoringForm';

function MonitoringFormContent() {
  const params = useSearchParams();

  const loteId = parseLoteId(
    params.getAll('loteId').length
      ? params.getAll('loteId')
      : params.getAll('idLote'),
  );

  return (
    <div className={'space-y-4'}>
      <MonitoringForm
        key={loteId ?? 'invalid'}
        loteId={loteId}
      />
    </div>
  );
}

export default function MonitoringFormPage() {
  return (
    <Suspense fallback={<div>Cargando formulario...</div>}>
      <MonitoringFormContent />
    </Suspense>
  );
}
