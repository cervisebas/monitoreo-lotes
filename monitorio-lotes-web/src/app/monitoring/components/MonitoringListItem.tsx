import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBug,
  faCalendarDays,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import type { DatabaseId } from '@/lib/database/utils/id';
import { formatMonitoringDate } from '../utils/formatMonitoringDate';
import type { MonitoringOverview } from '../utils/loadMonitorings';
import { MonitoringStatusBadge } from './MonitoringStatusBadge';

export type MonitoringListItemProps = {
  monitoring: MonitoringOverview;
  onOpen: (id: DatabaseId) => void;
};

export function MonitoringListItem({
  monitoring,
  onOpen,
}: MonitoringListItemProps) {
  const { monitoreo, lote, cultivo, plaga } = monitoring;
  const loteLabel = lote?.nombre ?? `Lote ${monitoreo.idLote}`;
  const plagaLabel = plaga?.nombre ?? `Plaga ${monitoreo.idPlaga}`;
  const cultivoLabel = cultivo?.nombre ?? 'Sin cultivo';

  return (
    <li>
      <button
        type={'button'}
        onClick={() => onOpen(monitoreo.id)}
        className={
          'flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
        }
      >
        <span
          className={
            'flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600'
          }
        >
          <FontAwesomeIcon
            icon={faBug}
            aria-hidden={'true'}
            className={'size-4'}
          />
        </span>

        <span className={'min-w-0 flex-1'}>
          <span className={'flex flex-wrap items-center gap-2'}>
            <span className={'truncate text-sm font-semibold text-slate-900'}>
              {loteLabel}
            </span>

            <MonitoringStatusBadge synchronized={monitoreo.synchronized} />
          </span>

          <span className={'mt-0.5 block truncate text-xs text-slate-500'}>
            {plagaLabel} · {cultivoLabel}
          </span>

          <span
            className={
              'mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400'
            }
          >
            <span>Conteo: {monitoreo.conteo}</span>

            <span className={'inline-flex items-center gap-1'}>
              <FontAwesomeIcon
                icon={faCalendarDays}
                aria-hidden={'true'}
                className={'size-3'}
              />
              {formatMonitoringDate(monitoreo.updateAt)}
            </span>
          </span>
        </span>

        <FontAwesomeIcon
          icon={faChevronRight}
          aria-hidden={'true'}
          className={'size-3 shrink-0 text-slate-400'}
        />
      </button>
    </li>
  );
}
