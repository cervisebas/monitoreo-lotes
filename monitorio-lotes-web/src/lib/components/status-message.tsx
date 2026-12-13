'use client';

import type { ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { clsx } from 'clsx';

export type StatusMessageVariant = 'error' | 'warning' | 'info';

export type StatusMessageSize = 'sm' | 'md' | 'lg';

export type StatusMessageProps = {
  variant: StatusMessageVariant;
  title?: ReactNode;
  description?: ReactNode;
  /** Se usa como descripción cuando no se define `description`. */
  children?: ReactNode;
  size?: StatusMessageSize;
  className?: string;
};

type VariantStyles = {
  icon: IconDefinition;
  iconClassName: string;
  titleClassName: string;
  descriptionClassName: string;
};

const variantStyles: Record<StatusMessageVariant, VariantStyles> = {
  error: {
    icon: faCircleExclamation,
    iconClassName: 'text-rose-600',
    titleClassName: 'text-rose-900',
    descriptionClassName: 'text-rose-700',
  },
  warning: {
    icon: faTriangleExclamation,
    iconClassName: 'text-amber-600',
    titleClassName: 'text-amber-900',
    descriptionClassName: 'text-amber-700',
  },
  info: {
    icon: faCircleInfo,
    iconClassName: 'text-sky-600',
    titleClassName: 'text-sky-900',
    descriptionClassName: 'text-sky-700',
  },
};

const iconSizeClasses: Record<StatusMessageSize, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-9',
};

const gapSizeClasses: Record<StatusMessageSize, string> = {
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-3',
};

const titleSizeClasses: Record<StatusMessageSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const descriptionSizeClasses: Record<StatusMessageSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-sm',
};

const srOnlyLabels: Record<StatusMessageVariant, string> = {
  error: 'Error',
  warning: 'Advertencia',
  info: 'Información',
};

export function StatusMessage({
  variant,
  title,
  description,
  children,
  size = 'md',
  className,
}: StatusMessageProps) {
  const style = variantStyles[variant];
  const content = description ?? children;

  return (
    <div
      role={variant === 'info' ? 'status' : 'alert'}
      className={clsx(
        'flex flex-col items-center justify-center text-center',
        gapSizeClasses[size],
        className,
      )}
    >
      <FontAwesomeIcon
        icon={style.icon}
        aria-hidden={'true'}
        className={clsx('shrink-0', iconSizeClasses[size], style.iconClassName)}
      />

      {title || content ? (
        <div className={'min-w-0'}>
          {title && (
            <p
              className={clsx(
                'font-semibold',
                titleSizeClasses[size],
                style.titleClassName,
              )}
            >
              {title}
            </p>
          )}

          {content && (
            <p
              className={clsx(
                descriptionSizeClasses[size],
                style.descriptionClassName,
                { 'mt-1': Boolean(title) },
              )}
            >
              {content}
            </p>
          )}
        </div>
      ) : (
        <span className={'sr-only'}>{srOnlyLabels[variant]}</span>
      )}
    </div>
  );
}
