'use client';

import { forwardRef, useImperativeHandle, useState } from 'react';
import { faListUl, faPlus } from '@fortawesome/free-solid-svg-icons';
import { BottomSheet } from '@/lib/components';
import { SheetAction } from '../shared/components/SheetAction';
import { LoteGeoJsonPropertyValue } from '../interfaces/LoteGeoJsonPropertyValue';

export interface LoteActionsSheetRef {
  open(value: LoteGeoJsonPropertyValue): void;
  close(): void;
}

export interface LoteActionsSheetProps {
  onCreateMonitoring?(value: LoteGeoJsonPropertyValue): void;
  onListMonitorings?(value: LoteGeoJsonPropertyValue): void;
  onClose?(): void;
}

export const LoteActionsSheet = forwardRef<
  LoteActionsSheetRef,
  LoteActionsSheetProps
>(function LoteActionsSheet(props, ref) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<LoteGeoJsonPropertyValue | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      open: (nextValue: LoteGeoJsonPropertyValue) => {
        setValue(nextValue);
        setOpen(true);
      },
      close: () => setOpen(false),
    }),
    [],
  );

  function handleClose() {
    setOpen(false);
    props.onClose?.();
  }

  function handleSelect(action: 'create' | 'list') {
    if (!value) {
      return;
    }

    if (action === 'create') {
      props.onCreateMonitoring?.(value);
    } else {
      props.onListMonitorings?.(value);
    }

    handleClose();
  }

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={value?.nombre}
      description={value ? `Cultivo: ${value.cultivo}` : undefined}
    >
      <div className={'flex flex-col gap-3'}>
        <SheetAction
          icon={faPlus}
          title={'Crear monitoreo'}
          description={'Registra un nuevo monitoreo para este lote.'}
          onClick={() => handleSelect('create')}
        />

        <SheetAction
          icon={faListUl}
          title={'Listar monitoreos'}
          description={'Consulta los monitoreos de este lote.'}
          onClick={() => handleSelect('list')}
        />
      </div>
    </BottomSheet>
  );
});
