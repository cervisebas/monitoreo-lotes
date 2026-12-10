'use client';

import dynamic from 'next/dynamic';
import { LoadingActivity } from '@lib/components/loading-activity';

const ClientMap = dynamic(() => import('./ClientMapContent'), {
  ssr: false,
  loading: () => (
    <div className={'flex size-full items-center justify-center'}>
      <LoadingActivity
        label={'Cargando mapa...'}
        size={'lg'}
      />
    </div>
  ),
});

export default ClientMap;
