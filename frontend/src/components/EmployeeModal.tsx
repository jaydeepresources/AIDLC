import { useEffect, useState, type FormEvent } from 'react';
import type { Employee, EmployeeCreate, EmployeeUpdate } from '../types/api';
import { validateEmployeeForm, type FieldErrors } from '../utils/validation';

interface EmployeeModalProps {
  isOpen: boolean;
  editingEmployee: Employee | null;
  onClose: () => void;
  onCreate: (payload: EmployeeCreate) => Promise<void>;
  onUpdate: (employeeId: string, payload: EmployeeUpdate) => Promise<void>;
}

const INITIAL_VALUES: EmployeeCreate = {
  employee_id: '',
  name: '',
  email: '',
  department: '',
  role: '',
};

export function EmployeeModal({
  isOpen,
  editingEmployee,
  onClose,
  onCreate,
  onUpdate,
}: EmployeeModalProps) {
  const isEdit = Boolean(editingEmployee);
  const [values, setValues] = useState<EmployeeCreate>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<keyof EmployeeCreate>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingEmployee) {
      setValues({
        employee_id: editingEmployee.employee_id,
        name: editingEmployee.name,
        email: editingEmployee.email,
        department: editingEmployee.department,
        role: editingEmployee.role,
      });
    } else {
      setValues(INITIAL_VALUES);
    }
    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [isOpen, editingEmployee]);

  if (!isOpen) return null;

  const handleChange = (field: keyof EmployeeCreate, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const errors = validateEmployeeForm(values, isEdit);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && editingEmployee) {
        await onUpdate(editingEmployee.employee_id, {
          name: values.name.trim(),
          email: values.email.trim(),
          department: values.department.trim(),
          role: values.role.trim(),
        });
      } else {
        await onCreate({
          employee_id: values.employee_id.trim(),
          name: values.name.trim(),
          email: values.email.trim(),
          department: values.department.trim(),
          role: values.role.trim(),
        });
      }
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save employee.',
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
      aria-labelledby="employee-modal-title"
      data-testid="employee-modal"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="employee-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            {isEdit ? 'Edit Employee' : 'Register Employee'}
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
          data-testid="employee-form"
        >
          {submitError && (
            <div
              role="alert"
              data-testid="employee-form-error"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="employee-id-input"
              className="block text-sm font-medium text-slate-700"
            >
              Employee ID
            </label>
            <input
              id="employee-id-input"
              data-testid="employee-id-input"
              type="text"
              value={values.employee_id}
              disabled={isEdit}
              onChange={(e) => handleChange('employee_id', e.target.value)}
              placeholder="e.g. EMP-101"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            />
            {isEdit && (
              <p className="mt-1 text-xs text-slate-500">
                Employee ID is immutable after registration.
              </p>
            )}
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
              htmlFor="employee-name-input"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="employee-name-input"
              data-testid="employee-name-input"
              type="text"
              value={values.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. Jordan Rivera"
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
              htmlFor="employee-email-input"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="employee-email-input"
              data-testid="employee-email-input"
              type="email"
              value={values.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="e.g. jordan.rivera@company.com"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {fieldErrors.email && (
              <p
                data-testid="error-email"
                className="mt-1 text-xs text-rose-600"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="employee-department-input"
                className="block text-sm font-medium text-slate-700"
              >
                Department
              </label>
              <input
                id="employee-department-input"
                data-testid="employee-department-input"
                type="text"
                value={values.department}
                onChange={(e) => handleChange('department', e.target.value)}
                placeholder="e.g. Cloud Engineering"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {fieldErrors.department && (
                <p
                  data-testid="error-department"
                  className="mt-1 text-xs text-rose-600"
                >
                  {fieldErrors.department}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="employee-role-input"
                className="block text-sm font-medium text-slate-700"
              >
                Role
              </label>
              <input
                id="employee-role-input"
                data-testid="employee-role-input"
                type="text"
                value={values.role}
                onChange={(e) => handleChange('role', e.target.value)}
                placeholder="e.g. Staff Engineer"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {fieldErrors.role && (
                <p
                  data-testid="error-role"
                  className="mt-1 text-xs text-rose-600"
                >
                  {fieldErrors.role}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              data-testid="cancel-employee-button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-employee-button"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Register Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
