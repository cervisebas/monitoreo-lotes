import type { Metadata } from 'next';
import { MonitoringForm } from './components/MonitoringForm';

export const metadata: Metadata = {
  title: 'Nuevo monitoreo',
};

type MonitoringFormPageProps = {
  searchParams: Promise<{
    loteId?: string | string[];
    idLote?: string | string[];
  }>;
};

function parseLoteId(value: string | string[] | undefined): number | null {
  const rawValue = Array.isArray(value) ? value[0] : value;

  if (!rawValue) {
    return null;
  }

  const loteId = Number(rawValue);

  return Number.isInteger(loteId) && loteId > 0 ? loteId : null;
}

export default async function MonitoringFormPage({
  searchParams,
}: MonitoringFormPageProps) {
  const params = await searchParams;
  const loteId = parseLoteId(params.loteId ?? params.idLote);

  return (
    <div className={'space-y-4'}>
      <div>
        <h1 className={'text-lg font-semibold tracking-tight text-slate-900'}>
          Nuevo monitoreo
        </h1>

        <p className={'mt-1 text-sm text-slate-500'}>
          Registra el conteo, la observación y las imágenes del lote.
        </p>
      </div>

      <MonitoringForm key={loteId ?? 'invalid'} loteId={loteId} />
    </div>
  );
}
