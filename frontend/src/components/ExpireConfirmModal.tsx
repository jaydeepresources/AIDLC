import { useState } from 'react';
import type { Certification } from '../types/api';

interface ExpireConfirmModalProps {
  certification: Certification | null;
  onClose: () => void;
  onConfirmExpire: (id: number) => Promise<void>;
}

export function ExpireConfirmModal({
  certification,
  onClose,
  onConfirmExpire,
}: ExpireConfirmModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!certification) return null;

  const handleConfirm = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirmExpire(certification.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to expire certification.',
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
      aria-labelledby="expire-modal-title"
      data-testid="expire-confirm-modal"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
        <h2
          id="expire-modal-title"
          className="text-lg font-semibold text-slate-900"
        >
          Mark Certification Expired?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          This will manually mark{' '}
          <span className="font-medium text-slate-900">
            {certification.name}
          </span>{' '}
          for{' '}
          <span className="font-medium text-slate-900">
            {certification.employee_name ?? certification.employee_id}
          </span>{' '}
          as <span className="font-medium text-rose-700">Expired</span>. You can
          renew it later if needed.
        </p>

        {error && (
          <div
            role="alert"
            data-testid="expire-error"
            className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            data-testid="cancel-expire-button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="confirm-expire-button"
            disabled={isSubmitting}
            onClick={handleConfirm}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Expiring...' : 'Mark Expired'}
          </button>
        </div>
      </div>
    </div>
  );
}
