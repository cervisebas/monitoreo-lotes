'use client';

import dynamic from 'next/dynamic';

const DatabaseInitializer = dynamic(
  () => import('./DatabaseInitializer'),
  { ssr: false },
);

export default function DatabaseInitializerLoader() {
  return <DatabaseInitializer />;
}
