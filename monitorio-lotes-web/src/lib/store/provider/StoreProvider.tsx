'use client';

import { useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore } from '@/lib/store';

interface IStoreProviderProps {
  children: React.ReactNode;
}

export default function StoreProvider(props: IStoreProviderProps) {
  const [store] = useState<AppStore>(makeStore());

  return (
    <Provider store={store}>
      {props.children}
    </Provider>
  );
}
