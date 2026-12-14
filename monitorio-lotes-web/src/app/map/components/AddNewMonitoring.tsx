import { Button } from '@/lib/components';
import { useAppSelector } from '@/lib/store/hooks';
import { selectEstaDentroDeAlgunLote } from '@/lib/store/slices/lotesUbicacionSlice';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { clsx } from 'clsx';

export function AddNewMonitoring() {
  const intoLote = useAppSelector(selectEstaDentroDeAlgunLote);

  return (
    <div
      className={
        clsx(
          'absolute bottom-0 left-0 w-full flex justify-center px-5 pb-6 z-65',
          'translate-y-full opacity-0 transition-all',
          {
            'translate-y-0! opacity-100!': intoLote,
          },
        )
      }
    >
      <Button>
        <div className={'flex flex-row gap-4 items-center'}>
          <FontAwesomeIcon icon={faPlus} size={'lg'} />
          <span>Añadir monitoreo</span>
        </div>
      </Button>
    </div>
  );
}
