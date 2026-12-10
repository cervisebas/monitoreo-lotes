'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { clsx } from 'clsx';
import { useModalDialog } from '@lib/hooks/useModalDialog';

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  /** Etiqueta accesible cuando no se renderiza un título visible. */
  ariaLabel?: string;
  className?: string;
  bodyClassName?: string;
};

export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  ariaLabel,
  className,
  bodyClassName,
}: BottomSheetProps) {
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
      aria-label={!title ? (ariaLabel ?? 'Panel') : undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      onPointerDown={handleBackdropClick}
      className={clsx(
        'ui-bottom-sheet fixed inset-x-0 bottom-0 top-auto mx-auto my-0 max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-hidden rounded-t-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl shadow-slate-900/20 outline-none open:flex open:flex-col sm:bottom-4 sm:max-w-lg sm:rounded-3xl',
        className,
      )}
    >
      <div
        aria-hidden={'true'}
        className={
          'mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-slate-200 sm:hidden'
        }
      />

      {hasHeader && (
        <div
          className={
            'flex items-start justify-between gap-3 px-5 pt-3 pb-3 sm:px-6 sm:pt-5'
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
                'inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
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
            'min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6',
            { 'pt-1': hasHeader, 'pt-4': !hasHeader },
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
