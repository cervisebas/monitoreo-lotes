import { BottomSheet } from '@/lib/components';
import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { SheetAction } from '../shared/components/SheetAction';
import { faMapLocation } from '@fortawesome/free-solid-svg-icons';

export interface MoreOptionsSheetRef {
  open(): void;
  close(): void;
}

export interface MoreOptionsSheetProps {
  moveAllShapes(): void;
}

export const MoreOptionsSheet = forwardRef(function (props: MoreOptionsSheetProps, ref: React.Ref<MoreOptionsSheetRef>) {
  const [open, setOpen] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      open: () => setOpen(true),
      close: () => setOpen(false),
    }),
    [],
  );


  function handleClose() {
    setOpen(false);
  }

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={'Más opciones'}
    >
      <div className={'flex flex-col gap-3'}>
        <SheetAction
          icon={faMapLocation}
          title={'Mover todas las piezas a mi'}
          description={'Mueve todos los lotes a tu ubicación actual.'}
          onClick={() => props.moveAllShapes()}
        />
      </div>
    </BottomSheet>
  );
});
