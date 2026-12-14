'use client';

import dynamic from 'next/dynamic';

const GlobalComponentsLoader = dynamic(() => import('./GlobalComponents'), {
  ssr: false,
});

export default GlobalComponentsLoader;
