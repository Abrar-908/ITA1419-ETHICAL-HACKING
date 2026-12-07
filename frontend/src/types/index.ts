export interface SystemHealth {
  status: string;
  service: string;
  version: string;
  database: string;
  database_engine?: string;
  mode: string;
}

export interface ModuleStatus {
  name: string;
  status: string;
  capabilities: string[];
}

export interface SystemStatusResponse {
  platform: string;
  modules: {
    module_1_phishing: ModuleStatus;
    module_2_vishing_pretexting: ModuleStatus;
    module_3_awareness_training: ModuleStatus;
  };
  compliance: {
    zero_credential_harvesting: boolean;
    authorized_testing_only: boolean;
    immutable_audit_logging: boolean;
  };
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'admin' | 'analyst' | 'employee';
  department_id?: number | null;
  job_title?: string;
  is_active?: boolean;
  created_at?: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  risk_score: number;
  employee_count?: number;
}
