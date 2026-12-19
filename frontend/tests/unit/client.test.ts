import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiClient, extractErrorMessage } from '../../src/api/client';

describe('apiClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('extracts string and 422 array error messages', () => {
    expect(extractErrorMessage({ detail: 'Duplicate Employee ID' }, 'Fallback')).toBe(
      'Duplicate Employee ID',
    );
    expect(
      extractErrorMessage(
        {
          detail: [{ loc: ['body', 'email'], msg: 'value is not a valid email' }],
        },
        'Fallback',
      ),
    ).toBe('email: value is not a valid email');
    expect(extractErrorMessage(null, 'Fallback')).toBe('Fallback');
  });

  it('calls employee and certification endpoints with expected URLs and methods', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.listEmployees('alice');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/employees?search=alice',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    );

    await apiClient.listCertifications({
      search: 'aws',
      status: 'Expiring Soon',
      timeline: 30,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/certifications?search=aws&status=Expiring+Soon&timeline=30',
      expect.any(Object),
    );

    await apiClient.renewCertification(5, {
      date_achieved: '2026-12-19',
      expiration_date: '2027-12-19',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/certifications/5/renew',
      expect.objectContaining({ method: 'POST' }),
    );

    await apiClient.expireCertification(5);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/certifications/5/expire',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('throws ApiError with parsed detail on non-OK response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        text: async () => JSON.stringify({ detail: 'Employee ID already exists' }),
      }),
    );

    await expect(
      apiClient.createEmployee({
        employee_id: 'EMP-1',
        name: 'Test',
        email: 't@example.com',
        department: 'Eng',
        role: 'Dev',
      }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 409,
      message: 'Employee ID already exists',
    });

    try {
      await apiClient.expireCertification(999);
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
    }
  });
});
