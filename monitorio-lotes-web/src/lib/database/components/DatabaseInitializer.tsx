'use client';

import { useEffect } from 'react';
import { dbReady } from '../migrate';

export default function DatabaseInitializer() {
  useEffect(() => {
    dbReady
      .then(() => {
        console.log('Base de datos inicializada correctamente');
      })
      .catch((error) => {
        console.error('Error ejecutando migraciones:', error);
      });
  }, []);

  return null;
}
