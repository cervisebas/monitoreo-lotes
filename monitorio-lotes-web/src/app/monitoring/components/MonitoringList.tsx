'use client';

import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faClock,
  faCloudArrowUp,
  faMapLocationDot,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';
import { Button, LoadingActivity, StatusMessage } from '@/lib/components';
import type { DatabaseId } from '@/lib/database/utils/id';
import type { Cultivo } from '@/lib/database/schemas/cultivos';
import type { Lote } from '@/lib/database/schemas/lotes';
import { refMonitoringInfoSheet } from '../constants/Refs';
import {
  formatMonitoringCount,
  formatMonitoringTotal,
} from '../utils/formatMonitoringCount';
import {
  getMonitoringsByLote,
  getPendingMonitorings,
  type MonitoringOverview,
} from '../utils/loadMonitorings';
import { MonitoringListItem } from './MonitoringListItem';

export type MonitoringListProps = {
  /**
   * Cuando se indica, la lista muestra todos los monitoreos del lote (tanto
   * pendientes como sincronizados) en lugar de solo los pendientes globales.
   */
  loteId?: number;
};

type MonitoringListState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      items: MonitoringOverview[];
      lote?: Lote;
      cultivo?: Cultivo;
    };

const cardClassName =
  'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';

type ListSummaryProps = {
  loteId: number;
  lote?: Lote;
  cultivo?: Cultivo;
  total: number;
  pendingCount: number;
  onReload: () => void;
};

function LoteSummary({
  loteId,
  lote,
  cultivo,
  total,
  pendingCount,
  onReload,
}: ListSummaryProps) {
  return (
    <div
      className={
        'rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm'
      }
    >
      <div
        className={
          'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
        }
      >
        <div className={'flex items-start gap-3'}>
          <span
            className={
              'flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600'
            }
          >
            <FontAwesomeIcon
              icon={faMapLocationDot}
              aria-hidden={'true'}
              className={'size-4'}
            />
          </span>

          <div className={'min-w-0'}>
            <p className={'truncate text-sm font-semibold text-slate-900'}>
              {lote?.nombre ?? `Lote ${loteId}`}
            </p>

            <p className={'mt-0.5 text-xs text-slate-500'}>
              {cultivo?.nombre ?? 'Sin cultivo'} ·{' '}
              {formatMonitoringTotal(total)}
            </p>

            {pendingCount > 0 && (
              <p
                className={
                  'mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700'
                }
              >
                <FontAwesomeIcon
                  icon={faClock}
                  aria-hidden={'true'}
                  className={'size-3'}
                />
                {formatMonitoringCount(pendingCount)}
              </p>
            )}
          </div>
        </div>

        <Button variant={'secondary'} size={'sm'} onClick={onReload}>
          <FontAwesomeIcon
            icon={faRotate}
            aria-hidden={'true'}
            className={'size-3.5'}
          />
          Refrescar lista
        </Button>
      </div>
    </div>
  );
}

type EmptyStateProps = {
  title: string;
  description: string;
  onReload: () => void;
};

function EmptyState({ title, description, onReload }: EmptyStateProps) {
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
          {title}
        </h2>

        <p className={'mt-1 max-w-sm text-sm text-slate-500'}>{description}</p>

        <Button variant={'secondary'} onClick={onReload} className={'mt-5'}>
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

export function MonitoringList({ loteId }: MonitoringListProps) {
  const [state, setState] = useState<MonitoringListState>({
    status: 'loading',
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      if (loteId === undefined) {
        return { items: await getPendingMonitorings() };
      }

      return getMonitoringsByLote(loteId);
    }

    load()
      .then((data) => {
        if (active) {
          setState({ status: 'ready', ...data });
        }
      })
      .catch((error: unknown) => {
        console.error(error);

        if (active) {
          setState({
            status: 'error',
            message:
              loteId === undefined
                ? 'No se pudieron cargar los monitoreos pendientes.'
                : 'No se pudieron cargar los monitoreos del lote.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [loteId, reloadToken]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadToken((value) => value + 1);
  }, []);

  function openMonitoring(id: DatabaseId) {
    refMonitoringInfoSheet.current?.open(id);
  }

  if (state.status === 'loading') {
    return (
      <section className={cardClassName}>
        <LoadingActivity
          label={
            loteId === undefined
              ? 'Cargando monitoreos pendientes...'
              : 'Cargando monitoreos del lote...'
          }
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

  const { items } = state;
  const pendingCount = items.filter(
    (item) => !item.monitoreo.synchronized,
  ).length;

  return (
    <section className={'space-y-4'}>
      {loteId !== undefined ? (
        <LoteSummary
          loteId={loteId}
          lote={state.lote}
          cultivo={state.cultivo}
          total={items.length}
          pendingCount={pendingCount}
          onReload={reload}
        />
      ) : (
        <PendingSummary count={items.length} onReload={reload} />
      )}

      {items.length === 0 ? (
        <EmptyState
          title={
            loteId === undefined
              ? 'No hay monitoreos pendientes'
              : 'Sin monitoreos registrados'
          }
          description={
            loteId === undefined
              ? 'Todos los monitoreos guardados en este dispositivo ya se sincronizaron con el servidor.'
              : 'Este lote todavía no tiene monitoreos guardados en este dispositivo.'
          }
          onReload={reload}
        />
      ) : (
        <ul className={'space-y-3'}>
          {items.map((item) => (
            <MonitoringListItem
              key={String(item.monitoreo.id)}
              monitoring={item}
              onOpen={openMonitoring}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

type PendingSummaryProps = {
  count: number;
  onReload: () => void;
};

function PendingSummary({ count, onReload }: PendingSummaryProps) {
  if (count === 0) {
    return null;
  }

  return (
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
            {formatMonitoringCount(count)}
          </p>

          <p className={'mt-0.5 text-xs text-amber-700'}>
            Se subirán automáticamente en la próxima sincronización.
          </p>
        </div>
      </div>

      <Button variant={'secondary'} size={'sm'} onClick={onReload}>
        <FontAwesomeIcon
          icon={faRotate}
          aria-hidden={'true'}
          className={'size-3.5'}
        />
        Refrescar lista
      </Button>
    </div>
  );
}
