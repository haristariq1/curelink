import { STATUS, STATUS_LABELS } from '../../utils/constants.js';
import { joinClasses } from '../../utils/text.js';

const STYLES = {
  [STATUS.BOOKED]: 'border-control text-ink',
  [STATUS.CHECKED_IN]: 'border-brand text-brand',
  [STATUS.IN_CONSULTATION]: 'border-brand bg-brand text-on-brand',
  [STATUS.COMPLETED]: 'border-transparent bg-brand-soft text-brand',
  [STATUS.CANCELLED]: 'border-line text-muted',
  [STATUS.NO_SHOW]: 'border-danger text-danger',
};

export function StatusBadge({ status }) {
  return (
    <span className={joinClasses('rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}
