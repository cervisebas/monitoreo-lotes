'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Header } from '@lib/layout/header';
import { Sidebar } from '@lib/layout/sidebar';
import { useMediaQuery } from '@lib/hooks/useMediaQuery';
import { getPageInfo, hasBackNavigation } from '@lib/constants/navigation';
import clsx from 'clsx';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [sidebarState, setSidebarState] = useState({
    open: false,
    pathname,
  });
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pageInfo = getPageInfo(pathname);
  const showBackButton = hasBackNavigation(pathname);

  // Se cierra solo si cambia la ruta, sin efectos ni renders en cascada.
  const isSidebarOpen = sidebarState.open && sidebarState.pathname === pathname;

  const openSidebar = () => {
    setSidebarState({ open: true, pathname });
  };

  const closeSidebar = useCallback(() => {
    setSidebarState((current) => ({ ...current, open: false }));

    if (!isDesktop) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
  }, [isDesktop]);

  // Vuelve a la pantalla anterior o al mapa si no hay historial.
  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push('/map');
  }, [router]);

  // Bloquea el scroll y permite cerrar con Escape mientras el menú está abierto.
  useEffect(() => {
    if (!isSidebarOpen || isDesktop) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSidebar();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isSidebarOpen, isDesktop, closeSidebar]);

  return (
    <div className={'flex min-h-dvh bg-slate-50 text-slate-900'}>
      {isSidebarOpen && (
        <button
          type={'button'}
          aria-label={'Cerrar menú'}
          tabIndex={-1}
          onClick={closeSidebar}
          className={
            'fixed inset-0 z-998 bg-slate-900/40 backdrop-blur-sm md:hidden'
          }
        />
      )}

      <Sidebar
        open={isSidebarOpen}
        isDesktop={isDesktop}
        onClose={closeSidebar}
      />

      <div className={'flex min-w-0 flex-1 flex-col'}>
        <Header
          title={pageInfo?.label ?? '-'}
          isSidebarOpen={isSidebarOpen}
          onOpenMenu={openSidebar}
          menuButtonRef={menuButtonRef}
          onBack={showBackButton ? goBack : undefined}
        />

        <main
          id={'contenido'}
          className={clsx('flex-1', {
            'px-4 py-6 sm:px-6 sm:py-8 lg:px-8': !pageInfo?.fullcontent,
          })}
        >
          <div
            className={clsx({
              'mx-auto w-full max-w-5xl': !pageInfo?.fullcontent,
              'size-full': pageInfo?.fullcontent,
            })}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
