'use client';

import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faCloudArrowUp,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';
import { Button, LoadingActivity, StatusMessage } from '@/lib/components';
import type { DatabaseId } from '@/lib/database/utils/id';
import { refMonitoringInfoSheet } from '../constants/Refs';
import { formatMonitoringCount } from '../utils/formatMonitoringCount';
import {
  getPendingMonitorings,
  type MonitoringOverview,
} from '../utils/loadMonitorings';
import { MonitoringListItem } from './MonitoringListItem';

type MonitoringListState =
  | { status: 'loading'; items: MonitoringOverview[] }
  | { status: 'error'; items: MonitoringOverview[]; message: string }
  | { status: 'ready'; items: MonitoringOverview[] };

const cardClassName =
  'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';

export function MonitoringList() {
  const [state, setState] = useState<MonitoringListState>({
    status: 'loading',
    items: [],
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    getPendingMonitorings()
      .then((items) => {
        if (active) {
          setState({ status: 'ready', items });
        }
      })
      .catch((error: unknown) => {
        console.error(error);

        if (active) {
          setState({
            status: 'error',
            items: [],
            message: 'No se pudieron cargar los monitoreos pendientes.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const reload = useCallback(() => {
    setState({ status: 'loading', items: [] });
    setReloadToken((value) => value + 1);
  }, []);

  function openMonitoring(id: DatabaseId) {
    refMonitoringInfoSheet.current?.open(id);
  }

  if (state.status === 'loading') {
    return (
      <section className={cardClassName}>
        <LoadingActivity
          label={'Cargando monitoreos pendientes...'}
          size={'lg'}
        />
      </section>
    );
  }

  if (state.status === 'error') {
    return (
      <section className={cardClassName}>
        <StatusMessage
          variant={'error'}
          title={'No se pudieron cargar los monitoreos'}
          description={state.message}
          size={'lg'}
        />

        <div className={'mt-6 flex justify-center'}>
          <Button variant={'secondary'} onClick={reload}>
            Reintentar
          </Button>
        </div>
      </section>
    );
  }

  if (state.items.length === 0) {
    return (
      <section className={cardClassName}>
        <div className={'flex flex-col items-center text-center'}>
          <span
            className={
              'flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600'
            }
          >
            <FontAwesomeIcon
              icon={faCircleCheck}
              aria-hidden={'true'}
              className={'size-6'}
            />
          </span>

          <h2
            className={
              'mt-4 text-base font-semibold tracking-tight text-slate-900'
            }
          >
            No hay monitoreos pendientes
          </h2>

          <p className={'mt-1 max-w-sm text-sm text-slate-500'}>
            Todos los monitoreos guardados en este dispositivo ya se
            sincronizaron con el servidor.
          </p>

          <Button variant={'secondary'} onClick={reload} className={'mt-5'}>
            <FontAwesomeIcon
              icon={faRotate}
              aria-hidden={'true'}
              className={'size-3.5'}
            />
            Volver a comprobar
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className={'space-y-4'}>
      <div
        className={
          'flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between'
        }
      >
        <div className={'flex items-start gap-3'}>
          <span
            className={
              'flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700'
            }
          >
            <FontAwesomeIcon
              icon={faCloudArrowUp}
              aria-hidden={'true'}
              className={'size-4'}
            />
          </span>

          <div className={'min-w-0'}>
            <p className={'text-sm font-semibold text-amber-900'}>
              {formatMonitoringCount(state.items.length)}
            </p>

            <p className={'mt-0.5 text-xs text-amber-700'}>
              Se subirán automáticamente en la próxima sincronización.
            </p>
          </div>
        </div>

        <Button variant={'secondary'} size={'sm'} onClick={reload}>
          <FontAwesomeIcon
            icon={faRotate}
            aria-hidden={'true'}
            className={'size-3.5'}
          />
          Refrescar lista
        </Button>
      </div>

      <ul className={'space-y-3'}>
        {state.items.map((item) => (
          <MonitoringListItem
            key={String(item.monitoreo.id)}
            monitoring={item}
            onOpen={openMonitoring}
          />
        ))}
      </ul>
    </section>
  );
}
