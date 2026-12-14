'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { navItems, isNavItemActive } from '@lib/constants/navigation';
import { clsx } from 'clsx';

type SidebarProps = {
  open: boolean;
  isDesktop: boolean;
  onClose: () => void;
};

export function Sidebar({ open, isDesktop, onClose }: SidebarProps) {
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && !isDesktop) {
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [open, isDesktop]);

  return (
    <aside
      id={'app-sidebar'}
      aria-label={'Navegación principal'}
      inert={!open && !isDesktop ? true : undefined}
      className={clsx(
        'fixed top-0 bottom-0 left-0 z-999 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white text-slate-600 shadow-2xl shadow-slate-900/10 transition-transform duration-300 ease-out motion-reduce:transition-none md:sticky md:top-0 md:bottom-auto md:z-auto md:h-dvh md:w-64 md:max-w-none md:translate-x-0 md:shadow-none',
        {
          'translate-x-0': open,
          '-translate-x-full': !open,
        },
      )}
    >
      {/* <div
        className={
          'flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4'
        }
      >
        <button
          ref={closeButtonRef}
          type={'button'}
          onClick={onClose}
          aria-label={'Cerrar menú'}
          className={
            'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 md:hidden'
          }
        >
          <FontAwesomeIcon icon={faXmark} className={'size-4'} />
        </button>
      </div> */}

      <nav className={'flex-1 overflow-y-auto px-3 py-4'}>
        <p
          className={
            'px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500'
          }
        >
          Secciones
        </p>

        <ul className={'space-y-1'}>
          {navItems.map((item) => {
            const isActive = isNavItemActive(item, pathname);

            if (item.noShow) {
              return null;
            }

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                >
                  <span
                    aria-hidden={'true'}
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors ${isActive
                        ? 'bg-indigo-100 text-indigo-600'
                        : 'bg-slate-100 text-slate-500 group-hover:text-slate-700'
                      }`}
                  >
                    <FontAwesomeIcon icon={item.icon} className={'size-4'} />
                  </span>
                  <span className={'truncate'}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
