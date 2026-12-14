'use client';

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from 'react';

import {
  Dialog,
  type DialogRef,
  type DialogSize,
} from '@lib/components/dialog';

import { LoadingActivity } from '@lib/components/loading-activity';

export type DialogLoadingValues = {
  message?: ReactNode;
  size?: DialogSize;
  className?: string;
};

export type DialogLoadingRef = {
  open: (values?: DialogLoadingValues) => void;
  close: () => void;
};

export const DialogLoading = forwardRef<DialogLoadingRef>((_, ref) => {
  const dialogRef = useRef<DialogRef>(null);

  useImperativeHandle(ref, () => ({
    open: (values) => {
      dialogRef.current?.open({
        message: 'Cargando información...',
        ...values,
        showCloseButton: false,
        closeOnBackdrop: false,
        closeOnEscape: false,
        ariaLabel: 'Cargando',
        children: (
          <div
            aria-busy={'true'}
            className={'flex flex-col items-center justify-center py-4'}
          >
            <LoadingActivity
              label={values?.message ?? 'Cargando información...'}
              size={'lg'}
            />
          </div>
        ),
      });
    },
    close: () => dialogRef.current?.close(),
  }));

  return <Dialog ref={dialogRef} />;
});

DialogLoading.displayName = 'DialogLoading';
