import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { clsx } from 'clsx';
import {
  monitoringStatusStyles,
  type MonitoringStatus,
} from '../constants/MonitoringStatus';

export type MonitoringStatusBadgeProps = {
  synchronized: boolean;
  className?: string;
};

export function MonitoringStatusBadge({
  synchronized,
  className,
}: MonitoringStatusBadgeProps) {
  const status: MonitoringStatus = synchronized ? 'synchronized' : 'pending';
  const style = monitoringStatusStyles[status];

  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
        style.badgeClassName,
        className,
      )}
    >
      <FontAwesomeIcon
        icon={style.icon}
        aria-hidden={'true'}
        className={'size-3'}
      />
      {style.label}
    </span>
  );
}
