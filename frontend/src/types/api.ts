export type CertificationStatus =
  | 'In Progress'
  | 'Active'
  | 'Expiring Soon'
  | 'Expired'
  | 'Renewed';

export interface Employee {
  id: number;
  employee_id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  created_at_utc: string;
  updated_at_utc: string;
}

export interface EmployeeCreate {
  employee_id: string;
  name: string;
  email: string;
  department: string;
  role: string;
}

export interface EmployeeUpdate {
  name?: string;
  email?: string;
  department?: string;
  role?: string;
}

export interface Certification {
  id: number;
  employee_id: string;
  employee_name?: string;
  name: string;
  issuing_authority: string;
  date_achieved: string;
  expiration_date: string | null;
  status: CertificationStatus;
  remarks: string | null;
  created_at_utc: string;
  updated_at_utc: string;
}

export interface CertificationCreate {
  employee_id: string;
  name: string;
  issuing_authority: string;
  date_achieved: string;
  expiration_date?: string | null;
  remarks?: string | null;
}

export interface CertificationUpdate {
  name?: string;
  issuing_authority?: string;
  date_achieved?: string;
  expiration_date?: string | null;
  remarks?: string | null;
}

export interface RenewalRequest {
  date_achieved: string;
  expiration_date: string;
  remarks?: string | null;
}

export interface DashboardSummary {
  kpis: {
    active: number;
    in_progress: number;
    expiring_soon: number;
  };
  upcoming_expirations: Certification[];
  recent_activity: Certification[];
}

export interface ListCertificationsParams {
  search?: string;
  status?: CertificationStatus | '';
  timeline?: 30 | 60 | 90 | '';
}
