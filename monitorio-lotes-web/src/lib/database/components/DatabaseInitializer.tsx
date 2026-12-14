'use client';

import React, { useEffect, useState } from 'react';
import { dbReady } from '../migrate';

interface DatabaseInitializerProps {
  children?: React.ReactNode;
}

export default function DatabaseInitializer(props: DatabaseInitializerProps) {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    dbReady
      .then(() => {
        setFinished(true);
        console.log('Base de datos inicializada correctamente');
      })
      .catch((error) => {
        console.error('Error ejecutando migraciones:', error);
      });
  }, []);

  if (finished) {
    return props.children;
  }

  return null;
}
