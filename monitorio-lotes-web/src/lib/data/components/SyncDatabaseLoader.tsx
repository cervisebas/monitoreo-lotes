'use client';

import dynamic from 'next/dynamic';

const SyncDatabase = dynamic(
  () => import('./SyncDatabase'),
  { ssr: false },
);

export default function SyncDatabaseLoader() {
  return <SyncDatabase />;
}
