import type { Certification, CertificationStatus } from '../types/api';
import { formatDaysUntilExpiry, formatDisplayDate } from '../utils/dates';
import { StatusBadge } from './StatusBadge';

interface CertificationCatalogProps {
  certifications: Certification[];
  search: string;
  statusFilter: CertificationStatus | '';
  timelineFilter: 30 | 60 | 90 | '';
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: CertificationStatus | '') => void;
  onTimelineFilterChange: (value: 30 | 60 | 90 | '') => void;
  onOpenAdd: () => void;
  onOpenEdit: (cert: Certification) => void;
  onOpenRenew: (cert: Certification) => void;
  onOpenExpire: (cert: Certification) => void;
}

export function CertificationCatalog({
  certifications,
  search,
  statusFilter,
  timelineFilter,
  isLoading,
  onSearchChange,
  onStatusFilterChange,
  onTimelineFilterChange,
  onOpenAdd,
  onOpenEdit,
  onOpenRenew,
  onOpenExpire,
}: CertificationCatalogProps) {
  const activeCount = certifications.filter(
    (c) => c.status === 'Active' || c.status === 'Renewed',
  ).length;
  const inProgressCount = certifications.filter(
    (c) => c.status === 'In Progress',
  ).length;
  const expiringSoonCount = certifications.filter(
    (c) => c.status === 'Expiring Soon',
  ).length;
  const expiredCount = certifications.filter(
    (c) => c.status === 'Expired',
  ).length;

  return (
    <section className="space-y-5" aria-label="Certification Catalog">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div
          data-testid="stat-card-active"
          className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Active
          </p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">
            {activeCount}
          </p>
        </div>
        <div
          data-testid="stat-card-in-progress"
          className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            In Progress
          </p>
          <p className="mt-1 text-2xl font-semibold text-sky-700">
            {inProgressCount}
          </p>
        </div>
        <div
          data-testid="stat-card-expiring"
          className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Expiring Soon
          </p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">
            {expiringSoonCount}
          </p>
        </div>
        <div
          data-testid="stat-card-expired"
          className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Expired
          </p>
          <p className="mt-1 text-2xl font-semibold text-rose-700">
            {expiredCount}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            data-testid="search-input"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search employee name, ID, or certification..."
            aria-label="Search certifications"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:max-w-xs"
          />

          <select
            data-testid="filter-status-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as CertificationStatus | '')
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="In Progress">In Progress</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
            <option value="Renewed">Renewed</option>
          </select>

          <select
            data-testid="filter-timeline-select"
            aria-label="Filter by expiry timeline"
            value={timelineFilter}
            onChange={(e) => {
              const val = e.target.value;
              onTimelineFilterChange(val ? (Number(val) as 30 | 60 | 90) : '');
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Timelines</option>
            <option value="30">Next 30 days</option>
            <option value="60">Next 60 days</option>
            <option value="90">Next 90 days</option>
          </select>
        </div>

        <button
          type="button"
          data-testid="open-add-cert-button"
          onClick={onOpenAdd}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          + Add Certification
        </button>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="overflow-x-auto">
          <table
            className="min-w-full divide-y divide-slate-200"
            data-testid="cert-table"
          >
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Certification
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Authority
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Achieved
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Expiration
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Countdown
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    Loading certifications...
                  </td>
                </tr>
              ) : certifications.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    data-testid="cert-empty-state"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No matching certifications found.
                  </td>
                </tr>
              ) : (
                certifications.map((cert) => {
                  const isExpired = cert.status === 'Expired';
                  return (
                    <tr
                      key={cert.id}
                      data-testid="cert-row"
                      className="hover:bg-slate-50/75"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-sm">
                        <div className="font-medium text-slate-900">
                          {cert.employee_name ?? cert.employee_id}
                        </div>
                        <div className="text-xs text-slate-500">
                          {cert.employee_id}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-slate-900">
                          {cert.name}
                        </div>
                        {cert.remarks && (
                          <div className="max-w-xs truncate text-xs text-slate-500">
                            {cert.remarks}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {cert.issuing_authority}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {formatDisplayDate(cert.date_achieved)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {formatDisplayDate(cert.expiration_date)}
                      </td>
                      <td
                        data-testid="cert-days-until-expiry"
                        className="whitespace-nowrap px-4 py-3 text-sm text-slate-700"
                      >
                        {formatDaysUntilExpiry(cert.expiration_date, cert.status)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm">
                        <StatusBadge status={cert.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid="edit-cert-button"
                            aria-label={`Edit ${cert.name}`}
                            onClick={() => onOpenEdit(cert)}
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            data-testid="renew-cert-button"
                            aria-label={`Renew ${cert.name}`}
                            onClick={() => onOpenRenew(cert)}
                            className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                          >
                            Renew
                          </button>
                          <button
                            type="button"
                            data-testid="expire-cert-button"
                            aria-label={`Expire ${cert.name}`}
                            disabled={isExpired}
                            onClick={() => onOpenExpire(cert)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Expire
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
