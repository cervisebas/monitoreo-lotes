'use client';

import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, SyntheticEvent } from 'react';

type UseModalDialogOptions = {
  open: boolean;
  onClose: () => void;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
};

/**
 * Sincroniza el estado de React con un <dialog> nativo:
 * foco atrapado, Escape, backdrop y bloqueo de scroll incluidos.
 */
export function useModalDialog({
  open,
  onClose,
  closeOnBackdrop = true,
  closeOnEscape = true,
}: UseModalDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Evita que el documento de fondo haga scroll mientras el modal está abierto.
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    if (!closeOnEscape) {
      event.preventDefault();
    }
  };

  // Solo notificamos al cerrarse por acción del usuario; los cierres
  // controlados desde el padre no vuelven a disparar onClose.
  const handleClose = () => {
    if (open) {
      onClose();
    }
  };

  const handleBackdropClick = (event: ReactPointerEvent<HTMLDialogElement>) => {
    if (closeOnBackdrop && event.target === event.currentTarget) {
      onClose();
    }
  };

  return {
    dialogRef,
    handleCancel,
    handleClose,
    handleBackdropClick,
  };
}
