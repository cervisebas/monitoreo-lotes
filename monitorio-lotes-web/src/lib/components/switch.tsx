'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className,
}: SwitchProps) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className={clsx('flex items-center justify-between gap-4', className)}>
      <div className={'min-w-0'}>
        <span id={labelId} className={'text-sm font-semibold text-slate-900'}>
          {label}
        </span>
        {description && (
          <p id={descriptionId} className={'mt-0.5 text-xs text-slate-500'}>
            {description}
          </p>
        )}
      </div>

      <button
        type={'button'}
        role={'switch'}
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={clsx(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60',
          {
            'bg-indigo-600': checked,
            'bg-slate-300': !checked,
          },
        )}
      >
        <span
          aria-hidden={'true'}
          className={clsx(
            'size-5 rounded-full bg-white shadow-sm transition-transform',
            {
              'translate-x-[22px]': checked,
              'translate-x-0.5': !checked,
            },
          )}
        />
      </button>
    </div>
  );
}
