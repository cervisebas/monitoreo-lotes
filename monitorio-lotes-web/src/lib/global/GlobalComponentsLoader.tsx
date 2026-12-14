'use client';

import dynamic from 'next/dynamic';

const ClientMap = dynamic(() => import('./GlobalComponents'), {
  ssr: false,
});

export default ClientMap;
