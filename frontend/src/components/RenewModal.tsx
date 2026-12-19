import { useEffect, useState, type FormEvent } from 'react';
import type { Certification, RenewalRequest } from '../types/api';
import { getTodayIsoDate } from '../utils/dates';
import { validateRenewalForm, type FieldErrors } from '../utils/validation';

interface RenewModalProps {
  certification: Certification | null;
  onClose: () => void;
  onRenew: (id: number, payload: RenewalRequest) => Promise<void>;
}

export function RenewModal({
  certification,
  onClose,
  onRenew,
}: RenewModalProps) {
  const [dateAchieved, setDateAchieved] = useState(getTodayIsoDate());
  const [expirationDate, setExpirationDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<keyof RenewalRequest>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!certification) return;
    setDateAchieved(getTodayIsoDate());
    setExpirationDate('');
    setRemarks(certification.remarks ?? '');
    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [certification]);

  if (!certification) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const payload: RenewalRequest = {
      date_achieved: dateAchieved,
      expiration_date: expirationDate,
      remarks: remarks.trim() ? remarks.trim() : null,
    };

    const errors = validateRenewalForm(payload);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onRenew(certification.id, payload);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to renew certification.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="renew-modal-title"
      data-testid="renew-modal"
    >
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="renew-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            Renew Certification
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 px-6 py-5"
          data-testid="renew-form"
        >
          <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
            <p className="font-medium text-slate-900">{certification.name}</p>
            <p className="text-xs text-slate-500">
              {certification.employee_name ?? certification.employee_id} (
              {certification.employee_id})
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              data-testid="renew-form-error"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="renew-issue-date-input"
              className="block text-sm font-medium text-slate-700"
            >
              New Issue Date
            </label>
            <input
              id="renew-issue-date-input"
              data-testid="renew-issue-date-input"
              type="date"
              value={dateAchieved}
              onChange={(e) => {
                setDateAchieved(e.target.value);
                setFieldErrors((prev) => ({ ...prev, date_achieved: undefined }));
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.date_achieved && (
              <p
                data-testid="error-renew-date_achieved"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.date_achieved}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="renew-expiry-date-input"
              className="block text-sm font-medium text-slate-700"
            >
              New Future Expiration Date
            </label>
            <input
              id="renew-expiry-date-input"
              data-testid="renew-expiry-date-input"
              type="date"
              value={expirationDate}
              onChange={(e) => {
                setExpirationDate(e.target.value);
                setFieldErrors((prev) => ({
                  ...prev,
                  expiration_date: undefined,
                }));
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.expiration_date && (
              <p
                data-testid="error-renew-expiration_date"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.expiration_date}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="renew-remarks-input"
              className="block text-sm font-medium text-slate-700"
            >
              Renewal Remarks <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="renew-remarks-input"
              data-testid="renew-remarks-input"
              rows={2}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                setFieldErrors((prev) => ({ ...prev, remarks: undefined }));
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.remarks && (
              <p
                data-testid="error-renew-remarks"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.remarks}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              data-testid="cancel-renew-button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-renew-button"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Renewing...' : 'Confirm Renewal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
