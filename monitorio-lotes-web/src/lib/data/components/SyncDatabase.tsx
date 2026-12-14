import { useEffect } from 'react';
import { syncDatabase } from '../syncDatabase';

export default function SyncDatabase() {
  useEffect(() => {
    syncDatabase()
      .then(() => {
        console.log('Base de datos sincronizada');
      })
      .catch((error) => {
        console.error('Error sincronizando:', error);
      });
  }, []);

  return null;
}
