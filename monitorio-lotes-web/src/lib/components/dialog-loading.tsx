'use client';

import type { ReactNode } from 'react';
import type { DialogSize } from '@lib/components/dialog';
import { Dialog } from '@lib/components/dialog';
import { LoadingActivity } from '@lib/components/loading-activity';

export type DialogLoadingProps = {
  open: boolean;
  /** Se usa solo para cerrar el diálogo de forma controlada. */
  onClose?: () => void;
  message?: ReactNode;
  size?: DialogSize;
  className?: string;
};

export function DialogLoading({
  open,
  onClose,
  message = 'Cargando información...',
  size = 'sm',
  className,
}: DialogLoadingProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose ?? (() => undefined)}
      size={size}
      showCloseButton={false}
      closeOnBackdrop={false}
      closeOnEscape={false}
      ariaLabel={'Cargando'}
      className={className}
    >
      <div
        aria-busy={'true'}
        className={'flex flex-col items-center justify-center py-4'}
      >
        <LoadingActivity label={message} size={'lg'} />
      </div>
    </Dialog>
  );
}
