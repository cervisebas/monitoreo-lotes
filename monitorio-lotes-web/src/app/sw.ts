/// <reference lib="webworker" />

import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry } from 'serwist';
import { Serwist } from 'serwist';

declare global {
  interface WorkerGlobalScope {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,

  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  runtimeCaching: defaultCache,

  fallbacks: {
    entries: [
      {
        url: '/offline',
        matcher: ({ request }) =>
          request.destination === 'document',
      },
    ],
  },
});

serwist.addEventListeners();

// Redireccion para el modo offline
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (
    event.request.mode === 'navigate' &&
    url.pathname === '/'
  ) {
    event.respondWith(
      Response.redirect(
        new URL('/map', self.location.origin),
        302,
      ),
    );
  }
});
