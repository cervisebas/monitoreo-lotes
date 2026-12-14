'use client';

import { forwardRef, useImperativeHandle, useState } from 'react';
import { faMapLocationDot } from '@fortawesome/free-solid-svg-icons';
import { BottomSheet } from '@/lib/components';
import type { LoteGeoJsonPropertyValue } from '../interfaces/LoteGeoJsonPropertyValue';
import { SheetAction } from '../shared/components/SheetAction';

export interface SelectLoteSheetRef {
  open(lotes: LoteGeoJsonPropertyValue[]): void;
  close(): void;
}

export interface SelectLoteSheetProps {
  /** Se llama con el lote elegido por el usuario. */
  onSelect(lote: LoteGeoJsonPropertyValue): void;
}

/**
 * Panel para elegir el lote cuando la ubicación actual está dentro de más de
 * uno. Si solo hay un lote, el llamador no necesita abrirlo.
 */
export const SelectLoteSheet = forwardRef<
  SelectLoteSheetRef,
  SelectLoteSheetProps
>(function SelectLoteSheet({ onSelect }, ref) {
  const [open, setOpen] = useState(false);
  const [lotes, setLotes] = useState<LoteGeoJsonPropertyValue[]>([]);

  useImperativeHandle(
    ref,
    () => ({
      open: (nextLotes) => {
        setLotes(nextLotes);
        setOpen(true);
      },
      close: () => setOpen(false),
    }),
    [],
  );

  function handleClose() {
    setOpen(false);
  }

  function handleSelect(lote: LoteGeoJsonPropertyValue) {
    onSelect(lote);
    handleClose();
  }

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={'Seleccionar lote'}
      description={
        'Estás dentro de varios lotes. ¿Para cuál querés registrar el monitoreo?'
      }
    >
      <div className={'flex flex-col gap-3'}>
        {lotes.map((lote) => (
          <SheetAction
            key={lote.id}
            icon={faMapLocationDot}
            title={lote.nombre}
            description={`Cultivo: ${lote.cultivo}`}
            onClick={() => handleSelect(lote)}
          />
        ))}
      </div>
    </BottomSheet>
  );
});
