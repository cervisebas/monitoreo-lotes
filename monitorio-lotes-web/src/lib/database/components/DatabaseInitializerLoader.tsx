'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const DatabaseInitializer = dynamic(
  () => import('./DatabaseInitializer'),
  { ssr: false },
);

interface DatabaseInitializerLoaderProps {
  children?: React.ReactNode;
}

export default function DatabaseInitializerLoader(props: DatabaseInitializerLoaderProps) {
  return (
    <DatabaseInitializer>
      {props.children}
    </DatabaseInitializer>
  );
}
