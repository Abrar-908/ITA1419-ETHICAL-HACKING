import {
  SystemHealth,
  SystemStatusResponse,
  User,
  Department,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface CampaignData {
  id: number;
  name: string;
  description?: string;
  template_id: number;
  target_department_id?: number;
  status: string;
  total_targets: number;
  delivered_count: number;
  opened_count?: number;
  clicked_count: number;
  reported_count: number;
  created_at: string;
  scheduled_start?: string;
  completed_at?: string;
  template_title?: string;
  target_department_name?: string;
}

export interface CampaignDetailData {
  id: number;
  name: string;
  description?: string;
  template_id: number;
  template_title: string;
  attack_vector: string;
  target_department: string;
  status: string;
  scheduled_start: string;
  completed_at?: string | null;
  total_targets: number;
  delivered_count: number;
  opened_count: number;
  clicked_count: number;
  reported_count: number;
  analytics: {
    click_rate: number;
    report_rate: number;
    interaction_rate: number;
    resilience_delta: number;
  };
  recent_events: Array<{
    id: number;
    event_type: string;
    target_email: string;
    details?: string;
    ip_address: string;
    created_at: string;
  }>;
}

export interface PhishingInboxItem {
  campaign_id: number;
  campaign_name: string;
  status: string;
  scheduled_start?: string;
  template_title: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  body_html: string;
  indicators: string[];
  landing_page_title: string;
  already_clicked: boolean;
  already_reported: boolean;
}

export interface TemplateData {
  id: number;
  title: string;
  attack_vector: string;
  difficulty: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  body_html: string;
  indicators_of_compromise?: string;
  landing_page_title?: string;
}

export interface ScenarioChoice {
  id: string;
  text: string;
  is_safest: boolean;
  risk_score: number;
  behavior_type: string;
  explanation: string;
  evaluation_tag: string;
}

export interface ScenarioData {
  id: number;
  title: string;
  category: string;
  caller_identity: string;
  spoofed_number: string;
  difficulty: string;
  description?: string;
  script_content: string;
  audio_text: string;
  correct_choice?: string;
  evaluation_dimension?: string;
  decision_tree_json?: string;
  suspicious_cues_json?: string;
  safe_countermeasures_json?: string;
  choices?: ScenarioChoice[];
}

export interface VulnerabilityDimensionMetric {
  dimension: string;
  vulnerability_score: number;
  resilience_rate: number;
  risk_level: string;
  total_evaluations: number;
}

export interface DepartmentVulnerabilityScore {
  department_id: number;
  department_name: string;
  department_code: string;
  total_attempts: number;
  vulnerability_score: number;
  correct_rate: number;
  risk_level: string;
  target_employees: number;
}

export interface VulnerabilityCalculatorData {
  total_attempts: number;
  distinct_participants: number;
  completion_rate: number;
  correct_response_rate: number;
  unsafe_response_rate: number;
  average_vulnerability_score: number;
  evaluation_dimensions: VulnerabilityDimensionMetric[];
  department_scores: DepartmentVulnerabilityScore[];
}

export interface ScenarioAttemptData {
  id: number;
  scenario_id: number;
  user_id: number;
  selected_choice: string;
  user_choice_letter?: string;
  evaluation_dimension?: string;
  detected_suspicion: boolean;
  vulnerability_score: number;
  feedback_notes?: string;
  completed_at: string;
  scenario_title?: string;
  scenario_category?: string;
  user_full_name?: string;
  department_name?: string;
}

export interface TrainingModuleData {
  id: number;
  title: string;
  topic: string;
  description: string;
  content_markdown: string;
  estimated_minutes: number;
  order_index: number;
}

export interface TrainingProgressData {
  total_modules: number;
  completed_modules_count: number;
  progress_percentage: number;
  completed_module_ids: number[];
  latest_quiz_score: number | null;
  total_quizzes_taken: number;
  areas_for_improvement: string[];
  recommended_materials: Array<{
    title: string;
    topic: string;
    reason: string;
    estimated_minutes: number;
    action?: string;
  }>;
}

export interface DepartmentComparisonData {
  department_name: string;
  department_code: string;
  pre_avg_score: number;
  post_avg_score: number;
  improvement_pct: number;
  participants: number;
}

export interface EmployeeProgressionData {
  user_id: number;
  full_name: string;
  department: string;
  pre_score: number | null;
  post_score: number | null;
  improvement_delta: number | null;
  modules_completed: number;
  status: string;
}

export interface ComparisonAnalyticsData {
  pre_training_avg: number;
  post_training_avg: number;
  improvement_delta: number;
  pre_pass_rate: number;
  post_pass_rate: number;
  total_pre_assessments: number;
  total_post_assessments: number;
  department_comparison: DepartmentComparisonData[];
  employee_progression: EmployeeProgressionData[];
}

export interface QuizQuestionData {
  id: number;
  module_id?: number;
  question_text: string;
  options_json: string;
  correct_index: number;
  explanation: string;
}

export interface AnalyticsOverview {
  total_employees: number;
  total_campaigns: number;
  active_campaigns?: number;
  average_risk_score: number;
  phishing_click_rate: number;
  suspicious_report_rate: number;
  training_completion_rate: number;
  employees_trained_count?: number;
}

export interface DepartmentMatrixItem {
  department: string;
  code: string;
  riskScore: number;
  clickRate: number;
  reportRate: number;
  headCount: number;
  riskLevel?: string;
}

export interface ActivityFeedItem {
  id: string;
  type: 'click' | 'report' | 'launch' | 'assessment';
  user: string;
  department: string;
  detail: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

export interface EmployeeSummaryData {
  awareness_score: number;
  composite_risk_score: number;
  risk_level: string;
  department_name: string;
  simulations_delivered: number;
  simulations_clicked: number;
  simulations_reported: number;
  scenarios_completed: number;
  scenarios_passed: number;
  total_modules: number;
  completed_modules: number;
  latest_quiz_score: number | null;
}

export interface SystemSettingsData {
  zero_credential_harvesting: boolean;
  authorized_domains_only: boolean;
  voice_synthesis_rate: string;
  audit_retention_days: string;
}

export interface AuditLogItem {
  id: number;
  user_id?: number;
  action: string;
  entity_type: string;
  entity_id?: number;
  details?: string;
  ip_address: string;
  created_at: string;
  user_email?: string;
}

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('awareness_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('awareness_token', token);
    } else {
      localStorage.removeItem('awareness_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const url = `${BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: response.statusText }));
      const detail = Array.isArray(errorData.detail)
        ? errorData.detail.map((d: any) => d.msg || String(d)).join(', ')
        : errorData.detail;
      throw new Error(detail || `HTTP error ${response.status}`);
    }

    if (response.status === 204) {
      return null as unknown as T;
    }

    return await response.json();
  }

  // --- Health & System ---
  async getHealth(): Promise<SystemHealth> {
    return this.request<SystemHealth>('/health');
  }

  async getSystemStatus(): Promise<SystemStatusResponse> {
    return this.request<SystemStatusResponse>('/system/status');
  }

  async getSystemSettings(): Promise<SystemSettingsData> {
    return this.request<SystemSettingsData>('/system/settings');
  }

  async updateSystemSettings(data: SystemSettingsData): Promise<SystemSettingsData> {
    return this.request<SystemSettingsData>('/system/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // --- Authentication ---
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(res.access_token);
    return res;
  }

  async register(data: { email: string; password: string; full_name: string; role?: string; department_id?: number; job_title?: string }): Promise<User> {
    return this.request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async changePassword(current_password: string, new_password: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password, new_password }),
    });
  }

  async logout(): Promise<{ message: string }> {
    try {
      const res = await this.request<{ message: string }>('/auth/logout', { method: 'POST' });
      this.setToken(null);
      return res;
    } finally {
      this.setToken(null);
    }
  }

  // --- Users & Employees ---
  async getUsers(params: { search?: string; department_id?: number; role?: string } = {}): Promise<User[]> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.department_id) query.set('department_id', params.department_id.toString());
    if (params.role) query.set('role', params.role);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<User[]>(`/users${qs}`);
  }

  async createUser(data: { email: string; password: string; full_name: string; department_id?: number; job_title?: string; role?: string }): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(userId: number, data: { full_name?: string; department_id?: number; job_title?: string; role?: string; is_active?: boolean; password?: string }): Promise<User> {
    return this.request<User>(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(userId: number): Promise<void> {
    return this.request<void>(`/users/${userId}`, { method: 'DELETE' });
  }

  // --- Departments ---
  async getPublicDepartments(): Promise<Array<{ id: number; name: string; code: string }>> {
    return this.request<Array<{ id: number; name: string; code: string }>>('/departments/public');
  }

  async getDepartments(): Promise<Department[]> {
    return this.request<Department[]>('/departments');
  }

  // --- Campaigns & Templates ---
  async getCampaigns(): Promise<CampaignData[]> {
    return this.request<CampaignData[]>('/campaigns');
  }

  async getMyPhishingInbox(): Promise<PhishingInboxItem[]> {
    return this.request<PhishingInboxItem[]>('/campaigns/my-inbox');
  }

  async getCampaignDetail(campaignId: number): Promise<CampaignDetailData> {
    return this.request<CampaignDetailData>(`/campaigns/${campaignId}`);
  }

  async getTemplates(): Promise<TemplateData[]> {
    return this.request<TemplateData[]>('/campaigns/templates');
  }

  async createTemplate(data: {
    title: string;
    attack_vector: string;
    difficulty: string;
    sender_name: string;
    sender_email: string;
    subject: string;
    body_html: string;
    indicators_of_compromise?: string;
    landing_page_title?: string;
  }): Promise<TemplateData> {
    return this.request<TemplateData>('/campaigns/templates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createCampaign(data: { name: string; template_id: number; target_department_id?: number | null; status?: string; description?: string; selected_employee_ids?: number[] }): Promise<CampaignData> {
    return this.request<CampaignData>('/campaigns', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async launchCampaign(campaignId: number): Promise<{ message: string }> {
    return this.request(`/campaigns/${campaignId}/launch`, { method: 'POST' });
  }

  async pauseCampaign(campaignId: number): Promise<{ message: string }> {
    return this.request(`/campaigns/${campaignId}/pause`, { method: 'POST' });
  }

  async completeCampaign(campaignId: number): Promise<{ message: string }> {
    return this.request(`/campaigns/${campaignId}/complete`, { method: 'POST' });
  }

  async deleteCampaign(campaignId: number): Promise<void> {
    return this.request<void>(`/campaigns/${campaignId}`, { method: 'DELETE' });
  }

  async recordCampaignEvent(campaignId: number, eventType: string, targetEmail: string): Promise<any> {
    return this.request(`/campaigns/${campaignId}/events`, {
      method: 'POST',
      body: JSON.stringify({
        campaign_id: campaignId,
        event_type: eventType.toLowerCase(),
        target_email: targetEmail,
        details: `Simulation event: ${eventType.toLowerCase()}`,
      }),
    });
  }

  // --- Vishing Scenarios ---
  async getScenarios(): Promise<ScenarioData[]> {
    return this.request<ScenarioData[]>('/scenarios');
  }

  async getVulnerabilityCalculator(): Promise<VulnerabilityCalculatorData> {
    return this.request<VulnerabilityCalculatorData>('/scenarios/metrics/calculator');
  }

  async getScenarioHistory(): Promise<ScenarioAttemptData[]> {
    return this.request<ScenarioAttemptData[]>('/scenarios/history/attempts');
  }

  async submitScenarioAttempt(
    scenarioId: number,
    choiceLetter: string,
    extra?: { selected_choice?: string; detected_suspicion?: boolean; vulnerability_score?: number; feedback_notes?: string }
  ): Promise<ScenarioAttemptData> {
    return this.request<ScenarioAttemptData>(`/scenarios/${scenarioId}/attempt`, {
      method: 'POST',
      body: JSON.stringify({
        scenario_id: scenarioId,
        selected_choice: extra?.selected_choice || choiceLetter,
        user_choice_letter: choiceLetter,
        detected_suspicion: extra?.detected_suspicion ?? (choiceLetter === 'C'),
        vulnerability_score: extra?.vulnerability_score ?? (choiceLetter === 'C' ? 10.0 : 80.0),
        feedback_notes: extra?.feedback_notes,
      }),
    });
  }

  // --- Training & Quiz ---
  async getTrainingModules(): Promise<TrainingModuleData[]> {
    return this.request<TrainingModuleData[]>('/training/modules');
  }

  async completeTrainingModule(moduleId: number): Promise<any> {
    return this.request(`/training/modules/${moduleId}/complete`, { method: 'POST' });
  }

  async getQuizQuestions(): Promise<QuizQuestionData[]> {
    return this.request<QuizQuestionData[]>('/training/questions');
  }

  async submitQuizResult(data: { score: number; total_questions: number; assessment_type?: string; answers_json?: string } | number, maybeTotal?: number): Promise<any> {
    const payload = typeof data === 'number'
      ? { score: data, total_questions: maybeTotal || 5, assessment_type: 'post_training' }
      : { assessment_type: 'post_training', ...data };

    return this.request('/training/quiz/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getTrainingProgress(): Promise<TrainingProgressData> {
    return this.request<TrainingProgressData>('/training/progress');
  }

  async getTrainingComparison(): Promise<ComparisonAnalyticsData> {
    return this.request<ComparisonAnalyticsData>('/training/comparison');
  }

  // --- Analytics & Reports ---
  async getRiskModelAnalytics(): Promise<any> {
    return this.request('/analytics/risk-model');
  }

  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    return this.request<AnalyticsOverview>('/analytics/overview');
  }

  async getDepartmentMatrix(): Promise<DepartmentMatrixItem[]> {
    return this.request<DepartmentMatrixItem[]>('/analytics/department-matrix');
  }

  async getBehavioralTrends(): Promise<Array<{ label: string; date: string; clickRate: number; reportRate: number; delivered: number }>> {
    return this.request('/analytics/trends');
  }

  async getRecentActivities(limit = 12): Promise<ActivityFeedItem[]> {
    return this.request<ActivityFeedItem[]>(`/analytics/recent-activities?limit=${limit}`);
  }

  async getEmployeeSummary(): Promise<EmployeeSummaryData> {
    return this.request<EmployeeSummaryData>('/analytics/employee-summary');
  }

  async getFilteredReports(params: {
    department_id?: number;
    user_id?: number;
    campaign_id?: number;
    simulation_type?: string;
    start_date?: string;
    end_date?: string;
  } = {}): Promise<any> {
    const qs = new URLSearchParams();
    if (params.department_id) qs.set('department_id', params.department_id.toString());
    if (params.user_id) qs.set('user_id', params.user_id.toString());
    if (params.campaign_id) qs.set('campaign_id', params.campaign_id.toString());
    if (params.simulation_type) qs.set('simulation_type', params.simulation_type);
    if (params.start_date) qs.set('start_date', params.start_date);
    if (params.end_date) qs.set('end_date', params.end_date);
    const queryStr = qs.toString() ? `?${qs.toString()}` : '';
    return this.request(`/reports/filtered${queryStr}`);
  }

  async downloadCsvReport(params: { department_id?: number; simulation_type?: string } = {}): Promise<void> {
    const qs = new URLSearchParams();
    if (params.department_id) qs.set('department_id', params.department_id.toString());
    if (params.simulation_type && params.simulation_type !== 'all') qs.set('simulation_type', params.simulation_type);
    const queryStr = qs.toString() ? `?${qs.toString()}` : '';
    const response = await fetch(`${BASE_URL}/reports/export/csv${queryStr}`, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
    });
    if (!response.ok) {
      throw new Error(`CSV download failed (${response.status})`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `awareness_io_report_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async exportPdfSummary(): Promise<any> {
    return this.request('/reports/export/pdf-summary');
  }

  async getExecutiveReport(): Promise<any> {
    return this.request('/reports/executive');
  }

  async getAuditLogs(): Promise<AuditLogItem[]> {
    return this.request<AuditLogItem[]>('/reports/audit-logs');
  }
}

export const api = new ApiClient();
export default api;
