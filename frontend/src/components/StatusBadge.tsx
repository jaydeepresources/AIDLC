import type { CertificationStatus } from '../types/api';
import { STATUS_BADGE_CLASSES } from '../utils/dates';

interface StatusBadgeProps {
  status: CertificationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClasses =
    STATUS_BADGE_CLASSES[status] ??
    'bg-slate-100 text-slate-700 ring-slate-500/20';

  return (
    <span
      data-testid="cert-status-badge"
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorClasses}`}
    >
      {status}
    </span>
  );
}
