'use client';

import type { RefObject } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';

type HeaderProps = {
  title: string;
  isSidebarOpen: boolean;
  onOpenMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

export function Header({
  title,
  isSidebarOpen,
  onOpenMenu,
  menuButtonRef,
}: HeaderProps) {
  return (
    <header
      className={
        'sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md'
      }
    >
      <div className={'flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8'}>
        <button
          ref={menuButtonRef}
          type={'button'}
          onClick={onOpenMenu}
          aria-label={'Abrir menú'}
          aria-controls={'app-sidebar'}
          aria-expanded={isSidebarOpen}
          className={
            '-ml-1 inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 md:hidden'
          }
        >
          <FontAwesomeIcon icon={faBars} className={'size-5'} />
        </button>

        <h1
          className={
            'min-w-0 truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg'
          }
        >
          {title}
        </h1>
      </div>
    </header>
  );
}
