import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import type { Certification, Employee } from '../../src/types/api';

function makeJsonResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(data),
  };
}

describe('Certification Lifecycle (US-102, US-103, US-104, US-105, US-109)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('supports adding, editing, renewing, and manually expiring certifications', async () => {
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

    const certifications: Certification[] = [
      {
        id: 10,
        employee_id: 'EMP-001',
        employee_name: 'Alice Vance',
        name: 'CISSP',
        issuing_authority: 'ISC2',
        date_achieved: '2024-01-01',
        expiration_date: '2027-01-05',
        status: 'Expiring Soon',
        remarks: 'Initial cert',
        created_at_utc: '2024-01-01T00:00:00Z',
        updated_at_utc: '2024-01-01T00:00:00Z',
      },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.startsWith('/api/v1/employees') && method === 'GET') {
          return makeJsonResponse([...employees]);
        }
        if (url.startsWith('/api/v1/certifications') && method === 'GET') {
          return makeJsonResponse([...certifications]);
        }
        if (url === '/api/v1/certifications' && method === 'POST') {
          const body = JSON.parse(String(init?.body));
          const created: Certification = {
            id: 11,
            employee_id: body.employee_id,
            employee_name: 'Alice Vance',
            name: body.name,
            issuing_authority: body.issuing_authority,
            date_achieved: body.date_achieved,
            expiration_date: body.expiration_date ?? null,
            status: body.expiration_date ? 'Active' : 'In Progress',
            remarks: body.remarks ?? null,
            created_at_utc: '2026-12-19T00:00:00Z',
            updated_at_utc: '2026-12-19T00:00:00Z',
          };
          certifications.push(created);
          return makeJsonResponse(created, 201);
        }
        if (url === '/api/v1/certifications/10' && method === 'PATCH') {
          const body = JSON.parse(String(init?.body));
          certifications[0] = { ...certifications[0], ...body };
          return makeJsonResponse(certifications[0]);
        }
        if (url === '/api/v1/certifications/10/renew' && method === 'POST') {
          const body = JSON.parse(String(init?.body));
          certifications[0] = {
            ...certifications[0],
            date_achieved: body.date_achieved,
            expiration_date: body.expiration_date,
            remarks: body.remarks ?? certifications[0].remarks,
            status: 'Active',
          };
          return makeJsonResponse(certifications[0]);
        }
        if (url === '/api/v1/certifications/10/expire' && method === 'POST') {
          certifications[0] = { ...certifications[0], status: 'Expired' };
          return makeJsonResponse(certifications[0]);
        }
        return makeJsonResponse({ detail: 'Not found' }, 404);
      }),
    );

    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('CISSP')).toBeInTheDocument();
    });
    expect(screen.getByTestId('cert-status-badge')).toHaveTextContent(
      'Expiring Soon',
    );
    expect(screen.getByTestId('stat-card-expiring')).toHaveTextContent('1');

    // Add certification with invalid dates first
    await user.click(screen.getByTestId('open-add-cert-button'));
    await user.type(screen.getByTestId('certificate-name-input'), 'AWS Security');
    await user.type(screen.getByTestId('issuing-authority-input'), 'AWS');
    await user.clear(screen.getByTestId('issue-date-input'));
    await user.type(screen.getByTestId('issue-date-input'), '2099-01-01');
    await user.click(screen.getByTestId('submit-cert-button'));

    expect(screen.getByTestId('error-date_achieved')).toHaveTextContent(
      'Date Achieved cannot be later than today.',
    );

    // Fix dates and submit
    await user.clear(screen.getByTestId('issue-date-input'));
    await user.type(screen.getByTestId('issue-date-input'), '2026-01-15');
    await user.type(screen.getByTestId('expiry-date-input'), '2028-01-15');
    await user.click(screen.getByTestId('submit-cert-button'));

    await waitFor(() => {
      expect(screen.getByText('AWS Security')).toBeInTheDocument();
    });

    // Edit first certification
    const editButtons = screen.getAllByTestId('edit-cert-button');
    await user.click(editButtons[0]);
    expect(screen.getByTestId('cert-employee-select')).toBeDisabled();
    await user.clear(screen.getByTestId('cert-remarks-input'));
    await user.type(screen.getByTestId('cert-remarks-input'), 'Updated remarks');
    await user.click(screen.getByTestId('submit-cert-button'));

    await waitFor(() => {
      expect(screen.getByText('Updated remarks')).toBeInTheDocument();
    });

    // Renew first certification
    const renewButtons = screen.getAllByTestId('renew-cert-button');
    await user.click(renewButtons[0]);
    await user.clear(screen.getByTestId('renew-issue-date-input'));
    await user.type(screen.getByTestId('renew-issue-date-input'), '2026-02-01');
    await user.type(screen.getByTestId('renew-expiry-date-input'), '2029-02-01');
    await user.click(screen.getByTestId('submit-renew-button'));

    await waitFor(() => {
      expect(screen.getByTestId('feedback-banner')).toHaveTextContent(
        'Renewed "CISSP" — status is now Active.',
      );
    });

    // Manually expire first certification
    const expireButtons = screen.getAllByTestId('expire-cert-button');
    await user.click(expireButtons[0]);
    expect(screen.getByTestId('expire-confirm-modal')).toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-expire-button'));

    await waitFor(() => {
      expect(screen.getByTestId('feedback-banner')).toHaveTextContent(
        'Marked "CISSP" as Expired.',
      );
    });
  });
});
