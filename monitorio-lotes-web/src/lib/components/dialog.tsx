'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { clsx } from 'clsx';
import { useModalDialog } from '@lib/hooks/useModalDialog';

export type DialogSize = 'sm' | 'md' | 'lg';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  /** Etiqueta accesible cuando no se renderiza un título visible. */
  ariaLabel?: string;
  className?: string;
  bodyClassName?: string;
};

const sizeClasses: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  ariaLabel,
  className,
  bodyClassName,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const { dialogRef, handleCancel, handleClose, handleBackdropClick } =
    useModalDialog({ open, onClose, closeOnBackdrop, closeOnEscape });

  const hasHeader = Boolean(title) || Boolean(description) || showCloseButton;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      aria-label={!title ? (ariaLabel ?? 'Diálogo') : undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      onPointerDown={handleBackdropClick}
      className={clsx(
        'ui-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl shadow-slate-900/10 outline-none open:flex open:flex-col',
        sizeClasses[size],
        className,
      )}
    >
      {hasHeader && (
        <div
          className={
            'flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6'
          }
        >
          <div className={'min-w-0'}>
            {title && (
              <h2
                id={titleId}
                className={
                  'text-base font-semibold tracking-tight text-slate-900 sm:text-lg'
                }
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                id={descriptionId}
                className={clsx('text-sm text-slate-500', {
                  'mt-1': Boolean(title),
                })}
              >
                {description}
              </p>
            )}
          </div>

          {showCloseButton && (
            <button
              type={'button'}
              onClick={onClose}
              aria-label={'Cerrar'}
              className={
                '-mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
              }
            >
              <FontAwesomeIcon icon={faXmark} className={'size-4'} />
            </button>
          )}
        </div>
      )}

      {children && (
        <div
          className={clsx(
            'min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6',
            bodyClassName,
          )}
        >
          {children}
        </div>
      )}

      {footer && (
        <div
          className={
            'flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6'
          }
        >
          {footer}
        </div>
      )}
    </dialog>
  );
}
