import { useEffect, useState, type FormEvent } from 'react';
import type {
  Certification,
  CertificationCreate,
  CertificationUpdate,
  Employee,
} from '../types/api';
import { getTodayIsoDate } from '../utils/dates';
import { validateCertificationForm, type FieldErrors } from '../utils/validation';

interface CertificationModalProps {
  isOpen: boolean;
  editingCert: Certification | null;
  employees: Employee[];
  onClose: () => void;
  onCreate: (payload: CertificationCreate) => Promise<void>;
  onUpdate: (id: number, payload: CertificationUpdate) => Promise<void>;
}

export function CertificationModal({
  isOpen,
  editingCert,
  employees,
  onClose,
  onCreate,
  onUpdate,
}: CertificationModalProps) {
  const isEdit = Boolean(editingCert);
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [issuingAuthority, setIssuingAuthority] = useState('');
  const [dateAchieved, setDateAchieved] = useState(getTodayIsoDate());
  const [expirationDate, setExpirationDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<keyof CertificationCreate>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCert) {
      setEmployeeId(editingCert.employee_id);
      setName(editingCert.name);
      setIssuingAuthority(editingCert.issuing_authority);
      setDateAchieved(editingCert.date_achieved);
      setExpirationDate(editingCert.expiration_date ?? '');
      setRemarks(editingCert.remarks ?? '');
    } else {
      setEmployeeId(employees[0]?.employee_id ?? '');
      setName('');
      setIssuingAuthority('');
      setDateAchieved(getTodayIsoDate());
      setExpirationDate('');
      setRemarks('');
    }
    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [isOpen, editingCert, employees]);

  if (!isOpen) return null;

  const clearFieldError = (field: keyof CertificationCreate) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const candidate: CertificationCreate = {
      employee_id: employeeId,
      name,
      issuing_authority: issuingAuthority,
      date_achieved: dateAchieved,
      expiration_date: expirationDate ? expirationDate : null,
      remarks: remarks.trim() ? remarks.trim() : null,
    };

    const errors = validateCertificationForm(candidate);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && editingCert) {
        await onUpdate(editingCert.id, {
          name: candidate.name.trim(),
          issuing_authority: candidate.issuing_authority.trim(),
          date_achieved: candidate.date_achieved,
          expiration_date: candidate.expiration_date,
          remarks: candidate.remarks,
        });
      } else {
        await onCreate({
          employee_id: candidate.employee_id.trim(),
          name: candidate.name.trim(),
          issuing_authority: candidate.issuing_authority.trim(),
          date_achieved: candidate.date_achieved,
          expiration_date: candidate.expiration_date,
          remarks: candidate.remarks,
        });
      }
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save certification.',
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
      aria-labelledby="cert-modal-title"
      data-testid="cert-modal"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="cert-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            {isEdit ? 'Edit Certification' : 'Add Certification'}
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
          data-testid="cert-form"
        >
          {submitError && (
            <div
              role="alert"
              data-testid="cert-form-error"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="cert-employee-select"
              className="block text-sm font-medium text-slate-700"
            >
              Employee
            </label>
            <select
              id="cert-employee-select"
              data-testid="cert-employee-select"
              value={employeeId}
              disabled={isEdit}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                clearFieldError('employee_id');
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="">Select an employee...</option>
              {employees.map((emp) => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.name} ({emp.employee_id})
                </option>
              ))}
            </select>
            {fieldErrors.employee_id && (
              <p
                data-testid="error-employee_id"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.employee_id}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="certificate-name-input"
              className="block text-sm font-medium text-slate-700"
            >
              Certification Name
            </label>
            <input
              id="certificate-name-input"
              data-testid="certificate-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError('name');
              }}
              placeholder="e.g. AWS Certified Solutions Architect"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.name && (
              <p data-testid="error-name" className="mt-1 text-xs text-rose-600">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="issuing-authority-input"
              className="block text-sm font-medium text-slate-700"
            >
              Issuing Authority
            </label>
            <input
              id="issuing-authority-input"
              data-testid="issuing-authority-input"
              type="text"
              value={issuingAuthority}
              onChange={(e) => {
                setIssuingAuthority(e.target.value);
                clearFieldError('issuing_authority');
              }}
              placeholder="e.g. Amazon Web Services"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.issuing_authority && (
              <p
                data-testid="error-issuing_authority"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.issuing_authority}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="issue-date-input"
                className="block text-sm font-medium text-slate-700"
              >
                Date Achieved
              </label>
              <input
                id="issue-date-input"
                data-testid="issue-date-input"
                type="date"
                value={dateAchieved}
                onChange={(e) => {
                  setDateAchieved(e.target.value);
                  clearFieldError('date_achieved');
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {fieldErrors.date_achieved && (
                <p
                  data-testid="error-date_achieved"
                  className="mt-1 text-xs text-rose-600"
                >
                  {fieldErrors.date_achieved}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="expiry-date-input"
                className="block text-sm font-medium text-slate-700"
              >
                Expiration Date <span className="text-slate-400">(optional)</span>
              </label>
              <input
                id="expiry-date-input"
                data-testid="expiry-date-input"
                type="date"
                value={expirationDate}
                onChange={(e) => {
                  setExpirationDate(e.target.value);
                  clearFieldError('expiration_date');
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {fieldErrors.expiration_date && (
                <p
                  data-testid="error-expiration_date"
                  className="mt-1 text-xs text-rose-600"
                >
                  {fieldErrors.expiration_date}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="cert-remarks-input"
              className="block text-sm font-medium text-slate-700"
            >
              Remarks <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="cert-remarks-input"
              data-testid="cert-remarks-input"
              rows={2}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                clearFieldError('remarks');
              }}
              placeholder="Notes, exam voucher ID, or renewal context..."
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.remarks && (
              <p
                data-testid="error-remarks"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.remarks}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              data-testid="cancel-cert-button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-cert-button"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Add Certification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
