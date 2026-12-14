import type { Metadata } from 'next';
import { parseLoteId } from '@/lib/utils/parseLoteId';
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

export default async function MonitoringFormPage({
  searchParams,
}: MonitoringFormPageProps) {
  const params = await searchParams;
  const loteId = parseLoteId(params.loteId ?? params.idLote);

  return (
    <div className={'space-y-4'}>
      <MonitoringForm key={loteId ?? 'invalid'} loteId={loteId} />
    </div>
  );
}
