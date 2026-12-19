import type {
  CertificationCreate,
  EmployeeCreate,
  RenewalRequest,
} from '../types/api';
import { getTodayIsoDate, parseIsoDateUtc } from './dates';

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmployeeForm(
  values: EmployeeCreate,
  isEdit: boolean,
): FieldErrors<keyof EmployeeCreate> {
  const errors: FieldErrors<keyof EmployeeCreate> = {};

  if (!isEdit) {
    const empId = values.employee_id.trim();
    if (!empId) {
      errors.employee_id = 'Employee ID is required.';
    } else if (empId.length > 100) {
      errors.employee_id = 'Employee ID must be 100 characters or fewer.';
    }
  }

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length > 200) {
    errors.name = 'Full name must be 200 characters or fewer.';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 320 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const department = values.department.trim();
  if (!department) {
    errors.department = 'Department is required.';
  } else if (department.length > 100) {
    errors.department = 'Department must be 100 characters or fewer.';
  }

  const role = values.role.trim();
  if (!role) {
    errors.role = 'Role is required.';
  } else if (role.length > 100) {
    errors.role = 'Role must be 100 characters or fewer.';
  }

  return errors;
}

export function validateCertificationForm(
  values: CertificationCreate,
  today: string = getTodayIsoDate(),
): FieldErrors<keyof CertificationCreate> {
  const errors: FieldErrors<keyof CertificationCreate> = {};

  if (!values.employee_id.trim()) {
    errors.employee_id = 'Employee is required.';
  }

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Certification name is required.';
  } else if (name.length > 200) {
    errors.name = 'Certification name must be 200 characters or fewer.';
  }

  const authority = values.issuing_authority.trim();
  if (!authority) {
    errors.issuing_authority = 'Issuing authority is required.';
  } else if (authority.length > 200) {
    errors.issuing_authority = 'Issuing authority must be 200 characters or fewer.';
  }

  if (!values.date_achieved) {
    errors.date_achieved = 'Date achieved is required.';
  } else {
    const achieved = parseIsoDateUtc(values.date_achieved);
    const todayDate = parseIsoDateUtc(today);
    if (!achieved) {
      errors.date_achieved = 'Enter a valid Date Achieved.';
    } else if (todayDate && achieved.getTime() > todayDate.getTime()) {
      errors.date_achieved = 'Date Achieved cannot be later than today.';
    }
  }

  if (values.expiration_date) {
    const exp = parseIsoDateUtc(values.expiration_date);
    if (!exp) {
      errors.expiration_date = 'Enter a valid Expiration Date.';
    } else if (values.date_achieved) {
      const achieved = parseIsoDateUtc(values.date_achieved);
      if (achieved && exp.getTime() <= achieved.getTime()) {
        errors.expiration_date =
          'Expiration Date must be strictly later than Date Achieved.';
      }
    }
  }

  if (values.remarks && values.remarks.length > 2000) {
    errors.remarks = 'Remarks must be 2000 characters or fewer.';
  }

  return errors;
}

export function validateRenewalForm(
  values: RenewalRequest,
  today: string = getTodayIsoDate(),
): FieldErrors<keyof RenewalRequest> {
  const errors: FieldErrors<keyof RenewalRequest> = {};
  const todayDate = parseIsoDateUtc(today);

  if (!values.date_achieved) {
    errors.date_achieved = 'New issue date is required.';
  } else {
    const achieved = parseIsoDateUtc(values.date_achieved);
    if (!achieved) {
      errors.date_achieved = 'Enter a valid issue date.';
    } else if (todayDate && achieved.getTime() > todayDate.getTime()) {
      errors.date_achieved = 'Issue date cannot be later than today.';
    }
  }

  if (!values.expiration_date) {
    errors.expiration_date = 'New expiration date is required.';
  } else {
    const exp = parseIsoDateUtc(values.expiration_date);
    if (!exp) {
      errors.expiration_date = 'Enter a valid expiration date.';
    } else {
      if (todayDate && exp.getTime() <= todayDate.getTime()) {
        errors.expiration_date = 'Renewal expiration date must be in the future.';
      } else if (values.date_achieved) {
        const achieved = parseIsoDateUtc(values.date_achieved);
        if (achieved && exp.getTime() <= achieved.getTime()) {
          errors.expiration_date =
            'Expiration date must be strictly later than issue date.';
        }
      }
    }
  }

  if (values.remarks && values.remarks.length > 2000) {
    errors.remarks = 'Remarks must be 2000 characters or fewer.';
  }

  return errors;
}
