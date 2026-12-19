import type {
  Certification,
  CertificationCreate,
  CertificationUpdate,
  Employee,
  EmployeeCreate,
  EmployeeUpdate,
  ListCertificationsParams,
  RenewalRequest,
} from '../types/api';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback;
  }
  const detail = (payload as { detail?: unknown }).detail;
  if (typeof detail === 'string' && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object' && 'msg' in item) {
          const loc = Array.isArray((item as { loc?: unknown }).loc)
            ? (item as { loc: unknown[] }).loc.slice(1).join('.')
            : '';
          const msg = String((item as { msg: unknown }).msg);
          return loc ? `${loc}: ${msg}` : msg;
        }
        return null;
      })
      .filter((m): m is string => Boolean(m));
    if (messages.length > 0) {
      return messages.join('; ');
    }
  }
  return fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const fallback = `Request failed with status ${response.status}`;
    const message = extractErrorMessage(parsed, fallback);
    throw new ApiError(message, response.status, parsed);
  }

  return parsed as T;
}

export const apiClient = {
  listEmployees(search?: string): Promise<Employee[]> {
    const params = new URLSearchParams();
    if (search && search.trim()) {
      params.set('search', search.trim());
    }
    const qs = params.toString();
    return request<Employee[]>(`/employees${qs ? `?${qs}` : ''}`);
  },

  createEmployee(payload: EmployeeCreate): Promise<Employee> {
    return request<Employee>('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEmployee(employeeId: string, payload: EmployeeUpdate): Promise<Employee> {
    return request<Employee>(`/employees/${encodeURIComponent(employeeId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  listCertifications(params?: ListCertificationsParams): Promise<Certification[]> {
    const qs = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      qs.set('search', params.search.trim());
    }
    if (params?.status) {
      qs.set('status', params.status);
    }
    if (params?.timeline) {
      qs.set('timeline', String(params.timeline));
    }
    const query = qs.toString();
    return request<Certification[]>(`/certifications${query ? `?${query}` : ''}`);
  },

  createCertification(payload: CertificationCreate): Promise<Certification> {
    return request<Certification>('/certifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateCertification(
    id: number,
    payload: CertificationUpdate,
  ): Promise<Certification> {
    return request<Certification>(`/certifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  renewCertification(id: number, payload: RenewalRequest): Promise<Certification> {
    return request<Certification>(`/certifications/${id}/renew`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  expireCertification(id: number): Promise<Certification> {
    return request<Certification>(`/certifications/${id}/expire`, {
      method: 'POST',
    });
  },
};
