import { useCallback, useEffect, useState } from 'react';
import { apiClient } from './api/client';
import { CertificationCatalog } from './components/CertificationCatalog';
import { CertificationModal } from './components/CertificationModal';
import { EmployeeDirectory } from './components/EmployeeDirectory';
import { EmployeeModal } from './components/EmployeeModal';
import { ExpireConfirmModal } from './components/ExpireConfirmModal';
import { RenewModal } from './components/RenewModal';
import type {
  Certification,
  CertificationCreate,
  CertificationStatus,
  CertificationUpdate,
  Employee,
  EmployeeCreate,
  EmployeeUpdate,
  RenewalRequest,
} from './types/api';

type ActiveTab = 'certifications' | 'employees';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('certifications');

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [certSearch, setCertSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CertificationStatus | ''>('');
  const [timelineFilter, setTimelineFilter] = useState<30 | 60 | 90 | ''>('');
  const [isLoadingCerts, setIsLoadingCerts] = useState(true);

  const [globalError, setGlobalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);

  const [renewingCert, setRenewingCert] = useState<Certification | null>(null);
  const [expiringCert, setExpiringCert] = useState<Certification | null>(null);

  const loadEmployees = useCallback(async (searchQuery: string) => {
    setIsLoadingEmployees(true);
    try {
      const data = await apiClient.listEmployees(searchQuery);
      setEmployees(data);
      setGlobalError(null);
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : 'Failed to load employees.',
      );
    } finally {
      setIsLoadingEmployees(false);
    }
  }, []);

  const loadCertifications = useCallback(
    async (
      searchQuery: string,
      status: CertificationStatus | '',
      timeline: 30 | 60 | 90 | '',
    ) => {
      setIsLoadingCerts(true);
      try {
        const data = await apiClient.listCertifications({
          search: searchQuery,
          status,
          timeline,
        });
        setCertifications(data);
        setGlobalError(null);
      } catch (err) {
        setGlobalError(
          err instanceof Error
            ? err.message
            : 'Failed to load certifications.',
        );
      } finally {
        setIsLoadingCerts(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadEmployees(employeeSearch);
  }, [employeeSearch, loadEmployees]);

  useEffect(() => {
    void loadCertifications(certSearch, statusFilter, timelineFilter);
  }, [certSearch, statusFilter, timelineFilter, loadCertifications]);

  const showFeedback = (message: string) => {
    setFeedback(message);
  };

  const handleCreateEmployee = async (payload: EmployeeCreate) => {
    const created = await apiClient.createEmployee(payload);
    await loadEmployees(employeeSearch);
    showFeedback(
      `Registered employee ${created.name} (${created.employee_id}).`,
    );
  };

  const handleUpdateEmployee = async (
    employeeId: string,
    payload: EmployeeUpdate,
  ) => {
    const updated = await apiClient.updateEmployee(employeeId, payload);
    await Promise.all([
      loadEmployees(employeeSearch),
      loadCertifications(certSearch, statusFilter, timelineFilter),
    ]);
    showFeedback(`Updated employee ${updated.name} (${updated.employee_id}).`);
  };

  const handleCreateCertification = async (payload: CertificationCreate) => {
    const created = await apiClient.createCertification(payload);
    await loadCertifications(certSearch, statusFilter, timelineFilter);
    showFeedback(`Added certification "${created.name}".`);
  };

  const handleUpdateCertification = async (
    id: number,
    payload: CertificationUpdate,
  ) => {
    const updated = await apiClient.updateCertification(id, payload);
    await loadCertifications(certSearch, statusFilter, timelineFilter);
    showFeedback(`Updated certification "${updated.name}".`);
  };

  const handleRenewCertification = async (
    id: number,
    payload: RenewalRequest,
  ) => {
    const renewed = await apiClient.renewCertification(id, payload);
    await loadCertifications(certSearch, statusFilter, timelineFilter);
    showFeedback(
      `Renewed "${renewed.name}" — status is now ${renewed.status}.`,
    );
  };

  const handleExpireCertification = async (id: number) => {
    const expired = await apiClient.expireCertification(id);
    await loadCertifications(certSearch, statusFilter, timelineFilter);
    showFeedback(
      `Marked "${expired.name}" as ${expired.status}.`,
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Corporate Certification Tracker
            </h1>
            <p className="text-sm text-slate-500">
              Employee &amp; Certification Lifecycle Management
            </p>
          </div>

          <nav
            className="inline-flex rounded-lg bg-slate-100 p-1"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              data-testid="tab-certifications"
              onClick={() => setActiveTab('certifications')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                activeTab === 'certifications'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Certifications
            </button>
            <button
              type="button"
              data-testid="tab-employees"
              onClick={() => setActiveTab('employees')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                activeTab === 'employees'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Employees
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {feedback && (
          <div
            role="status"
            data-testid="feedback-banner"
            className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="ml-4 text-xs font-medium text-emerald-700 hover:text-emerald-900"
              aria-label="Dismiss message"
            >
              Dismiss
            </button>
          </div>
        )}

        {globalError && (
          <div
            role="alert"
            data-testid="global-error-banner"
            className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <span>{globalError}</span>
            <button
              type="button"
              onClick={() => setGlobalError(null)}
              className="ml-4 text-xs font-medium text-rose-700 hover:text-rose-900"
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'certifications' ? (
          <CertificationCatalog
            certifications={certifications}
            search={certSearch}
            statusFilter={statusFilter}
            timelineFilter={timelineFilter}
            isLoading={isLoadingCerts}
            onSearchChange={setCertSearch}
            onStatusFilterChange={setStatusFilter}
            onTimelineFilterChange={setTimelineFilter}
            onOpenAdd={() => {
              setEditingCert(null);
              setIsCertModalOpen(true);
            }}
            onOpenEdit={(cert) => {
              setEditingCert(cert);
              setIsCertModalOpen(true);
            }}
            onOpenRenew={(cert) => setRenewingCert(cert)}
            onOpenExpire={(cert) => setExpiringCert(cert)}
          />
        ) : (
          <EmployeeDirectory
            employees={employees}
            search={employeeSearch}
            isLoading={isLoadingEmployees}
            onSearchChange={setEmployeeSearch}
            onOpenRegister={() => {
              setEditingEmployee(null);
              setIsEmployeeModalOpen(true);
            }}
            onOpenEdit={(emp) => {
              setEditingEmployee(emp);
              setIsEmployeeModalOpen(true);
            }}
          />
        )}
      </main>

      <EmployeeModal
        isOpen={isEmployeeModalOpen}
        editingEmployee={editingEmployee}
        onClose={() => setIsEmployeeModalOpen(false)}
        onCreate={handleCreateEmployee}
        onUpdate={handleUpdateEmployee}
      />

      <CertificationModal
        isOpen={isCertModalOpen}
        editingCert={editingCert}
        employees={employees}
        onClose={() => setIsCertModalOpen(false)}
        onCreate={handleCreateCertification}
        onUpdate={handleUpdateCertification}
      />

      <RenewModal
        certification={renewingCert}
        onClose={() => setRenewingCert(null)}
        onRenew={handleRenewCertification}
      />

      <ExpireConfirmModal
        certification={expiringCert}
        onClose={() => setExpiringCert(null)}
        onConfirmExpire={handleExpireCertification}
      />
    </div>
  );
}

export default App;
