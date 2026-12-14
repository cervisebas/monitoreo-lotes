'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type ReactNode,
} from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage } from '@fortawesome/free-solid-svg-icons';
import {
  BottomSheet,
  Button,
  LoadingActivity,
  StatusMessage,
} from '@/lib/components';
import type { DatabaseId } from '@/lib/database/utils/id';
import type { ImagenMonitoreo } from '@/lib/database/interfaces';
import { MonitoringStatusBadge } from '../components/MonitoringStatusBadge';
import { monitoringStatusStyles } from '../constants/MonitoringStatus';
import { formatMonitoringDate } from '../utils/formatMonitoringDate';
import {
  getMonitoringDetails,
  type MonitoringDetails,
} from '../utils/loadMonitorings';

export interface MonitoringInfoSheetRef {
  open(id: DatabaseId): void;
  close(): void;
}

type MonitoringInfoState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; details: MonitoringDetails };

type DetailItemProps = {
  label: string;
  value: ReactNode;
};

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div
      className={
        'min-w-0 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2.5'
      }
    >
      <dt
        className={
          'text-[11px] font-semibold tracking-wide text-slate-500 uppercase'
        }
      >
        {label}
      </dt>

      <dd className={'mt-0.5 truncate text-sm font-medium text-slate-900'}>
        {value}
      </dd>
    </div>
  );
}

function MonitoringImage({ image }: { image: ImagenMonitoreo }) {
  const [url] = useState(() => URL.createObjectURL(image.archivo));

  useEffect(() => {
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return (
    <a
      href={url}
      target={'_blank'}
      rel={'noreferrer'}
      title={image.nombre}
      className={
        'group relative block aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100'
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={image.nombre}
        className={
          'size-full object-cover transition-transform duration-200 group-hover:scale-105'
        }
      />
    </a>
  );
}

function MonitoringDetailContent({ details }: { details: MonitoringDetails }) {
  const { monitoreo, lote, cultivo, plaga, imagenes } = details;
  const statusStyle =
    monitoringStatusStyles[monitoreo.synchronized ? 'synchronized' : 'pending'];

  return (
    <div className={'space-y-5'}>
      <div className={'flex flex-wrap items-center gap-2'}>
        <MonitoringStatusBadge synchronized={monitoreo.synchronized} />

        <span className={'text-xs text-slate-500'}>
          {statusStyle.description}
        </span>
      </div>

      <dl className={'grid grid-cols-2 gap-3'}>
        <DetailItem
          label={'Lote'}
          value={lote?.nombre ?? `Lote ${monitoreo.idLote}`}
        />

        <DetailItem
          label={'Cultivo'}
          value={cultivo?.nombre ?? 'Sin cultivo'}
        />

        <DetailItem
          label={'Plaga'}
          value={plaga?.nombre ?? `Plaga ${monitoreo.idPlaga}`}
        />

        <DetailItem label={'Conteo'} value={monitoreo.conteo} />

        <div className={'col-span-2'}>
          <DetailItem
            label={'Registrado'}
            value={formatMonitoringDate(monitoreo.updateAt)}
          />
        </div>
      </dl>

      <div>
        <h3
          className={
            'text-xs font-semibold tracking-wide text-slate-500 uppercase'
          }
        >
          Observación
        </h3>

        <p
          className={
            'mt-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm leading-relaxed whitespace-pre-wrap text-slate-700'
          }
        >
          {monitoreo.observacion.trim() || 'Sin observación.'}
        </p>
      </div>

      <div>
        <h3
          className={
            'flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase'
          }
        >
          <FontAwesomeIcon
            icon={faImage}
            aria-hidden={'true'}
            className={'size-3.5'}
          />
          Imágenes ({imagenes.length})
        </h3>

        {imagenes.length > 0 ? (
          <div className={'mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3'}>
            {imagenes.map((image) => (
              <MonitoringImage
                key={`${image.nombre}-${image.updateAt}`}
                image={image}
              />
            ))}
          </div>
        ) : (
          <p
            className={
              'mt-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-4 text-center text-xs text-slate-500'
            }
          >
            Este monitoreo no tiene imágenes adjuntas.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Panel universal con la información de un monitoreo local.
 *
 * Se monta una sola vez en el layout raíz y se controla mediante
 * `refMonitoringInfoSheet`. Sirve tanto para monitoreos sincronizados como
 * para los que todavía están pendientes de subir.
 */
export const MonitoringInfoSheet = forwardRef<MonitoringInfoSheetRef>(
  function MonitoringInfoSheet(_, ref) {
    const [open, setOpen] = useState(false);
    const [monitoringId, setMonitoringId] = useState<DatabaseId | null>(null);
    const [reloadToken, setReloadToken] = useState(0);
    const [state, setState] = useState<MonitoringInfoState>({
      status: 'idle',
    });

    useImperativeHandle(
      ref,
      () => ({
        open: (id: DatabaseId) => {
          setMonitoringId(id);
          setState({ status: 'loading' });
          setOpen(true);
        },
        close: () => setOpen(false),
      }),
      [],
    );

    useEffect(() => {
      if (!open || monitoringId === null) {
        return;
      }

      let active = true;

      getMonitoringDetails(monitoringId)
        .then((details) => {
          if (!active) {
            return;
          }

          setState(
            details
              ? { status: 'ready', details }
              : {
                  status: 'error',
                  message: 'El monitoreo ya no existe en este dispositivo.',
                },
          );
        })
        .catch((error: unknown) => {
          console.error(error);

          if (active) {
            setState({
              status: 'error',
              message: 'No se pudo cargar la información del monitoreo.',
            });
          }
        });

      return () => {
        active = false;
      };
    }, [open, monitoringId, reloadToken]);

    function handleClose() {
      setOpen(false);
    }

    function retry() {
      if (monitoringId === null) {
        return;
      }

      setState({ status: 'loading' });
      setReloadToken((value) => value + 1);
    }

    const description =
      state.status === 'ready'
        ? (state.details.lote?.nombre ??
          `Lote ${state.details.monitoreo.idLote}`)
        : 'Información guardada en este dispositivo.';

    return (
      <BottomSheet
        open={open}
        onClose={handleClose}
        title={'Detalle del monitoreo'}
        description={description}
        footer={<Button onClick={handleClose}>Cerrar</Button>}
      >
        {state.status === 'loading' && (
          <div className={'py-10'}>
            <LoadingActivity label={'Cargando monitoreo...'} size={'lg'} />
          </div>
        )}

        {state.status === 'error' && (
          <div className={'py-6'}>
            <StatusMessage
              variant={'error'}
              title={'No se pudo mostrar el monitoreo'}
              description={state.message}
              size={'lg'}
            />

            <div className={'mt-5 flex justify-center'}>
              <Button variant={'secondary'} onClick={retry}>
                Reintentar
              </Button>
            </div>
          </div>
        )}

        {state.status === 'ready' && (
          <MonitoringDetailContent details={state.details} />
        )}
      </BottomSheet>
    );
  },
);
