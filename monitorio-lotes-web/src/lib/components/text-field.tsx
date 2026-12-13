'use client';

import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { clsx } from 'clsx';

export type TextFieldProps = ComponentProps<'input'> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  containerClassName?: string;
  labelClassName?: string;
};

export function TextField({
  label,
  hint,
  error,
  invalid,
  id,
  className,
  containerClassName,
  labelClassName,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const isInvalid = invalid ?? Boolean(error);

  return (
    <div className={clsx('min-w-0', containerClassName)}>
      {label && (
        <label
          htmlFor={fieldId}
          className={clsx(
            'text-xs font-semibold tracking-wide text-slate-500 uppercase',
            labelClassName,
          )}
        >
          {label}
        </label>
      )}

      <input
        id={fieldId}
        aria-invalid={isInvalid || undefined}
        className={clsx(
          'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
          { 'mt-1.5': Boolean(label) },
          {
            'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20':
              isInvalid,
          },
          className,
        )}
        {...props}
      />

      {error ? (
        <p className={'mt-1 text-xs text-rose-600'} role={'alert'}>
          {error}
        </p>
      ) : hint ? (
        <p className={'mt-1 text-xs text-slate-500'}>{hint}</p>
      ) : null}
    </div>
  );
}
