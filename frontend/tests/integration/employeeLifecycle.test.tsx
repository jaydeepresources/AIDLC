import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import type { Employee } from '../../src/types/api';

function makeJsonResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(data),
  };
}

describe('Employee Registration & Directory (US-101)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists, validates, registers, and edits employees with immutable employee_id', async () => {
    const employees: Employee[] = [
      {
        id: 1,
        employee_id: 'EMP-001',
        name: 'Alice Vance',
        email: 'alice@company.com',
        department: 'Security',
        role: 'Analyst',
        created_at_utc: '2026-01-01T00:00:00Z',
        updated_at_utc: '2026-01-01T00:00:00Z',
      },
    ];

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';

      if (url.startsWith('/api/v1/certifications')) {
        return makeJsonResponse([]);
      }
      if (url.startsWith('/api/v1/employees') && method === 'GET') {
        return makeJsonResponse([...employees]);
      }
      if (url === '/api/v1/employees' && method === 'POST') {
        const body = JSON.parse(String(init?.body));
        if (body.employee_id === 'EMP-001') {
          return makeJsonResponse({ detail: 'Employee ID already exists' }, 409);
        }
        const created: Employee = {
          id: 2,
          ...body,
          created_at_utc: '2026-12-19T00:00:00Z',
          updated_at_utc: '2026-12-19T00:00:00Z',
        };
        employees.push(created);
        return makeJsonResponse(created, 201);
      }
      if (url === '/api/v1/employees/EMP-001' && method === 'PATCH') {
        const body = JSON.parse(String(init?.body));
        employees[0] = { ...employees[0], ...body };
        return makeJsonResponse(employees[0]);
      }
      return makeJsonResponse({ detail: 'Not found' }, 404);
    });

    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByTestId('tab-employees'));
    await waitFor(() => {
      expect(screen.getByText('Alice Vance')).toBeInTheDocument();
    });

    // Open Register modal and trigger client-side validation
    await user.click(screen.getByTestId('open-register-employee-button'));
    await user.click(screen.getByTestId('submit-employee-button'));
    expect(screen.getByTestId('error-employee_id')).toBeInTheDocument();
    expect(screen.getByTestId('error-email')).toBeInTheDocument();

    // Test server 409 Conflict on duplicate ID
    await user.type(screen.getByTestId('employee-id-input'), 'EMP-001');
    await user.type(screen.getByTestId('employee-name-input'), 'Dup User');
    await user.type(screen.getByTestId('employee-email-input'), 'dup@company.com');
    await user.type(screen.getByTestId('employee-department-input'), 'IT');
    await user.type(screen.getByTestId('employee-role-input'), 'Admin');
    await user.click(screen.getByTestId('submit-employee-button'));

    await waitFor(() => {
      expect(screen.getByTestId('employee-form-error')).toHaveTextContent(
        'Employee ID already exists',
      );
    });

    // Register with unique ID
    await user.clear(screen.getByTestId('employee-id-input'));
    await user.type(screen.getByTestId('employee-id-input'), 'EMP-002');
    await user.clear(screen.getByTestId('employee-name-input'));
    await user.type(screen.getByTestId('employee-name-input'), 'Bob Carter');
    await user.click(screen.getByTestId('submit-employee-button'));

    await waitFor(() => {
      expect(screen.getByText('Bob Carter')).toBeInTheDocument();
    });
    expect(screen.getByTestId('feedback-banner')).toHaveTextContent(
      'Registered employee Bob Carter (EMP-002).',
    );

    // Edit EMP-001 and verify employee_id is immutable
    await user.click(screen.getByTestId('edit-employee-button-EMP-001'));
    expect(screen.getByTestId('employee-id-input')).toBeDisabled();
    await user.clear(screen.getByTestId('employee-role-input'));
    await user.type(screen.getByTestId('employee-role-input'), 'Lead Analyst');
    await user.click(screen.getByTestId('submit-employee-button'));

    await waitFor(() => {
      expect(screen.getByText('Lead Analyst')).toBeInTheDocument();
    });
  });
});
