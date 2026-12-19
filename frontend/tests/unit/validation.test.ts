import { describe, expect, it } from 'vitest';
import {
  validateCertificationForm,
  validateEmployeeForm,
  validateRenewalForm,
} from '../../src/utils/validation';

describe('validation helpers', () => {
  it('validates employee form fields on create and edit', () => {
    const emptyErrors = validateEmployeeForm(
      {
        employee_id: '',
        name: '',
        email: 'bad-email',
        department: '',
        role: '',
      },
      false,
    );
    expect(emptyErrors.employee_id).toBeDefined();
    expect(emptyErrors.name).toBeDefined();
    expect(emptyErrors.email).toBe('Enter a valid email address.');
    expect(emptyErrors.department).toBeDefined();
    expect(emptyErrors.role).toBeDefined();

    const validCreate = validateEmployeeForm(
      {
        employee_id: 'EMP-101',
        name: 'Jordan Rivera',
        email: 'jordan@company.com',
        department: 'Platform',
        role: 'Engineer',
      },
      false,
    );
    expect(validCreate).toEqual({});

    const validEdit = validateEmployeeForm(
      {
        employee_id: '',
        name: 'Jordan Rivera',
        email: 'jordan@company.com',
        department: 'Platform',
        role: 'Senior Engineer',
      },
      true,
    );
    expect(validEdit).toEqual({});
  });

  it('validates certification date rules', () => {
    const futureAchieved = validateCertificationForm(
      {
        employee_id: 'EMP-101',
        name: 'AWS SA',
        issuing_authority: 'AWS',
        date_achieved: '2026-12-20',
        expiration_date: '2027-12-20',
      },
      '2026-12-19',
    );
    expect(futureAchieved.date_achieved).toBe(
      'Date Achieved cannot be later than today.',
    );

    const badExpiry = validateCertificationForm(
      {
        employee_id: 'EMP-101',
        name: 'AWS SA',
        issuing_authority: 'AWS',
        date_achieved: '2026-12-10',
        expiration_date: '2026-12-10',
      },
      '2026-12-19',
    );
    expect(badExpiry.expiration_date).toBe(
      'Expiration Date must be strictly later than Date Achieved.',
    );

    const validNoExpiry = validateCertificationForm(
      {
        employee_id: 'EMP-101',
        name: 'CKA',
        issuing_authority: 'CNCF',
        date_achieved: '2026-12-10',
        expiration_date: null,
      },
      '2026-12-19',
    );
    expect(validNoExpiry).toEqual({});
  });

  it('validates renewal dates require future expiration', () => {
    const pastExpiry = validateRenewalForm(
      {
        date_achieved: '2026-12-19',
        expiration_date: '2026-12-19',
      },
      '2026-12-19',
    );
    expect(pastExpiry.expiration_date).toBe(
      'Renewal expiration date must be in the future.',
    );

    const validRenewal = validateRenewalForm(
      {
        date_achieved: '2026-12-19',
        expiration_date: '2027-12-19',
      },
      '2026-12-19',
    );
    expect(validRenewal).toEqual({});
  });
});
