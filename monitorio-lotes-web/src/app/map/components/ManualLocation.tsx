import React, { useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ManualLocationSheet, ManualLocationSheetRef } from '../panel/ManualLocationSheet';
import { faMapLocationDot } from '@fortawesome/free-solid-svg-icons';
import { useAppSelector } from '@/lib/store/hooks';
import { selectEstaDentroDeAlgunLote } from '@/lib/store/slices/lotesUbicacionSlice';
import { clsx } from 'clsx';

export function ManualLocation() {
  const intoLote = useAppSelector(selectEstaDentroDeAlgunLote);
  const refManualLocationSheet = useRef<ManualLocationSheetRef>(null);

  return (
    <React.Fragment>
      <button
        className={
          clsx(
            'absolute z-80 bottom-0 right-0 m-6 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-400 active:bg-indigo-800',
            'mb-6 transition-all',
            {
              'mb-22!': intoLote,
            },
          )
        }
        onClick={() => refManualLocationSheet.current?.open()}
      >
        <FontAwesomeIcon
          icon={faMapLocationDot}
          size={'lg'}
        />
      </button>

      <ManualLocationSheet ref={refManualLocationSheet} />
    </React.Fragment>
  );
}
