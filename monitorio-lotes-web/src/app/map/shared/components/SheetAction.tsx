import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

export interface SheetActionProps {
  icon: IconDefinition;
  title: string;
  description: string;
  onClick: () => void;
}

export function SheetAction({
  icon,
  title,
  description,
  onClick,
}: SheetActionProps) {
  return (
    <button
      type={'button'}
      onClick={onClick}
      className={
        'flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
      }
    >
      <span
        className={
          'flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600'
        }
      >
        <FontAwesomeIcon
          icon={icon}
          aria-hidden={'true'}
          className={'size-4'}
        />
      </span>

      <span className={'min-w-0 flex-1'}>
        <span className={'block text-sm font-semibold text-slate-900'}>
          {title}
        </span>
        <span className={'mt-0.5 block text-xs text-slate-500'}>
          {description}
        </span>
      </span>

      <FontAwesomeIcon
        icon={faChevronRight}
        aria-hidden={'true'}
        className={'size-3 shrink-0 text-slate-400'}
      />
    </button>
  );
}
