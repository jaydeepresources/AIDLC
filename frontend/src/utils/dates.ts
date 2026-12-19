import type { CertificationStatus } from '../types/api';

/**
 * Returns today's date as YYYY-MM-DD in local calendar time.
 */
export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a UTC midnight Date for exact day-diff math.
 */
export function parseIsoDateUtc(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

/**
 * Calculates calendar days between referenceDate (default today) and expirationDate.
 * Positive means days remaining; 0 means expires today; negative means days past expiry.
 */
export function getDaysUntilExpiry(
  expirationDate: string | null | undefined,
  referenceDate: string = getTodayIsoDate(),
): number | null {
  if (!expirationDate) {
    return null;
  }
  const exp = parseIsoDateUtc(expirationDate);
  const ref = parseIsoDateUtc(referenceDate);
  if (!exp || !ref) {
    return null;
  }
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((exp.getTime() - ref.getTime()) / msPerDay);
}

/**
 * Formats days-until-expiry into a concise human-readable label.
 */
export function formatDaysUntilExpiry(
  expirationDate: string | null | undefined,
  status: CertificationStatus,
  referenceDate: string = getTodayIsoDate(),
): string {
  if (!expirationDate) {
    return status === 'Expired' ? 'Manually expired' : 'No expiration';
  }
  const days = getDaysUntilExpiry(expirationDate, referenceDate);
  if (days === null) {
    return '—';
  }
  if (status === 'Expired' && days > 0) {
    return 'Manually expired';
  }
  if (days < 0) {
    const overdue = Math.abs(days);
    return `${overdue} ${overdue === 1 ? 'day' : 'days'} overdue`;
  }
  if (days === 0) {
    return 'Expires today';
  }
  return `${days} ${days === 1 ? 'day' : 'days'} left`;
}

/**
 * Formats a YYYY-MM-DD date string for display (e.g. "2026-12-19").
 */
export function formatDisplayDate(dateStr: string | null | undefined): string {
  if (!dateStr) {
    return '—';
  }
  return dateStr;
}

export const STATUS_BADGE_CLASSES: Record<CertificationStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'In Progress': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'Expiring Soon': 'bg-amber-50 text-amber-800 ring-amber-600/20',
  Expired: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Renewed: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
};
