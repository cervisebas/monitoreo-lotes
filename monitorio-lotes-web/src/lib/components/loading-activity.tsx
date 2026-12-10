'use client';

import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type LoadingActivitySize = 'sm' | 'md' | 'lg';

export type LoadingActivityProps = {
  label?: ReactNode;
  size?: LoadingActivitySize;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
};

const spinnerSizeClasses: Record<LoadingActivitySize, string> = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-9 border-[3px]',
};

export function LoadingActivity({
  label,
  size = 'md',
  orientation = 'vertical',
  className,
}: LoadingActivityProps) {
  return (
    <div
      role={'status'}
      className={clsx(
        'flex items-center justify-center text-center',
        {
          'flex-col gap-3': orientation === 'vertical',
          'flex-row gap-2.5': orientation === 'horizontal',
        },
        className,
      )}
    >
      <span
        aria-hidden={'true'}
        className={clsx(
          'shrink-0 animate-spin rounded-full border-slate-200 border-t-indigo-600 motion-reduce:animate-none',
          spinnerSizeClasses[size],
        )}
      />

      {label ? (
        <span className={'text-sm font-medium text-slate-600'}>{label}</span>
      ) : (
        <span className={'sr-only'}>Cargando</span>
      )}
    </div>
  );
}
