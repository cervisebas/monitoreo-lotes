import { Button } from '@/lib/components';
import { useAppSelector } from '@/lib/store/hooks';
import {
  selectEstaDentroDeAlgunLote,
  selectLotesEnUbicacion,
} from '@/lib/store/slices/lotesUbicacionSlice';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';
import { refSelectLoteSheet } from '../constants/Refs';

export function AddNewMonitoring() {
  const router = useRouter();
  const intoLote = useAppSelector(selectEstaDentroDeAlgunLote);
  const lotesEnUbicacion = useAppSelector(selectLotesEnUbicacion);

  function handleOpenForm() {
    const lotes = lotesEnUbicacion ?? [];

    if (lotes.length === 0) {
      return;
    }

    // Con un único lote no hace falta preguntar: va directo al formulario.
    if (lotes.length === 1) {
      router.push(`/monitoring-form?loteId=${lotes[0].id}`);
      return;
    }

    refSelectLoteSheet.current?.open(lotes);
  }

  return (
    <div
      className={clsx(
        'absolute bottom-0 left-0 w-full flex justify-center px-5 pb-6 z-65',
        'translate-y-full opacity-0 transition-all',
        {
          'translate-y-0! opacity-100!': intoLote,
        },
      )}
    >
      <Button onClick={handleOpenForm} disabled={!intoLote}>
        <div className={'flex flex-row gap-4 items-center'}>
          <FontAwesomeIcon icon={faPlus} size={'lg'} />
          <span>Añadir monitoreo</span>
        </div>
      </Button>
    </div>
  );
}
