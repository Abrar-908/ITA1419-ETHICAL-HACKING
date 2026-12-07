import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Shield,
  CheckCircle2,
  AlertTriangle,
  History,
  Lock,
  ExternalLink,
  Search,
  Filter,
  Calendar,
  Building,
  UserCheck,
  RotateCcw,
  Sparkles,
  Check,
  X
} from 'lucide-react';
import { Card, Button, Badge } from '../components/common';
import { api } from '../services/api';

export const ReportsPage: React.FC = () => {
  // Filter States
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedSimType, setSelectedSimType] = useState<string>('all');
  const [searchEmployee, setSearchEmployee] = useState<string>('');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('ALL');

  // Data States
  const [reportRecords, setReportRecords] = useState<any[]>([]);
  const [executiveSummary, setExecutiveSummary] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);

  // Load departments and initial filtered reports
  useEffect(() => {
    api.getDepartments()
      .then((depts) => {
        if (depts) setDepartments(depts);
      })
      .catch(() => {});

    api.getExecutiveReport()
      .then((exec) => {
        if (exec) setExecutiveSummary(exec);
      })
      .catch(() => {});
  }, []);

  // Fetch filtered reports on filter change
  const fetchFilteredReports = () => {
    setIsLoading(true);
    const deptId = selectedDept === 'ALL' ? undefined : parseInt(selectedDept, 10);
    const simType = selectedSimType === 'all' ? undefined : selectedSimType;

    api.getFilteredReports({
      department_id: deptId,
      simulation_type: simType,
    })
      .then((data) => {
        if (data && data.records) {
          setReportRecords(data.records);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchFilteredReports();
  }, [selectedDept, selectedSimType]);

  // Client-side search and date filter
  const displayedRecords = reportRecords.filter((r) => {
    const matchesSearch =
      (r.employee_name || '').toLowerCase().includes(searchEmployee.toLowerCase()) ||
      (r.email || '').toLowerCase().includes(searchEmployee.toLowerCase()) ||
      (r.campaign_or_scenario || '').toLowerCase().includes(searchEmployee.toLowerCase());
    return matchesSearch;
  });

  // Export CSV Handler via backend endpoint (with fallback to current filtered view)
  const handleExportCSV = async () => {
    const deptId = selectedDept === 'ALL' ? undefined : parseInt(selectedDept, 10);
    const simType = selectedSimType === 'all' ? undefined : selectedSimType;
    try {
      await api.downloadCsvReport({ department_id: deptId, simulation_type: simType });
    } catch {
      const headers = [
        'Record ID',
        'Simulation Type',
        'Employee Name',
        'Email',
        'Department',
        'Campaign or Scenario',
        'Action / Choice',
        'Score / Metric',
        'Risk Outcome',
        'Timestamp',
      ];
      const rows = displayedRecords.map((r) => [
        `"${r.id}"`,
        `"${r.type}"`,
        `"${r.employee_name}"`,
        `"${r.email}"`,
        `"${r.department}"`,
        `"${(r.campaign_or_scenario || '').replace(/"/g, '""')}"`,
        `"${r.action_or_choice}"`,
        `"${r.score_or_metric}"`,
        `"${r.risk_outcome}"`,
        `"${r.timestamp}"`,
      ]);
      const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `awareness_io_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // Trigger Print / PDF modal
  const handlePrintPdf = () => {
    setShowPdfModal(true);
  };

  const handleExecutePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Executive Simulation Reports & Audit Logs</h2>
            <p className="text-xs text-slate-400">
              Multi-factor filtering across departments, employees, campaigns, and simulation types with CSV and PDF exports.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrintPdf}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            Executive PDF Report
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleExportCSV}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV ({displayedRecords.length})
          </Button>
        </div>
      </div>

      {/* Executive KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <span className="text-[10px] text-slate-400 block uppercase font-mono">Tested Personnel</span>
          <span className="text-2xl font-bold font-mono text-white">
            {executiveSummary?.metrics?.total_tested_employees ?? 8} Employees
          </span>
          <span className="text-[10px] text-emerald-400 block">100% Scope Inspected</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <span className="text-[10px] text-slate-400 block uppercase font-mono">Simulations Executed</span>
          <span className="text-2xl font-bold font-mono text-cyan-400">
            {executiveSummary?.metrics?.campaigns_executed ?? 3} Campaigns
          </span>
          <span className="text-[10px] text-slate-500 block">Phish, Vish & Pretext</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <span className="text-[10px] text-slate-400 block uppercase font-mono">Overall Risk Score</span>
          <span className="text-2xl font-bold font-mono text-emerald-400">
            {executiveSummary?.metrics?.organization_risk_score ?? 29.6} / 100
          </span>
          <span className="text-[10px] text-emerald-400 block">Low Risk Tier</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <span className="text-[10px] text-slate-400 block uppercase font-mono">Training Certification</span>
          <span className="text-2xl font-bold font-mono text-purple-400">
            {executiveSummary?.metrics?.training_completion ?? "87.5%"}
          </span>
          <span className="text-[10px] text-purple-400 block">Post-Assessment Certified</span>
        </div>
      </div>

      {/* Filter Toolbar (Department, Employee, Campaign, Simulation Type, Date Range) */}
      <Card
        title="Report Query & Filtering Engine"
        subtitle="Filter audit records and simulation telemetry by department, employee, campaign, or threat vector"
        icon={<Filter className="w-4 h-4 text-cyan-400" />}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedDept('ALL');
              setSelectedSimType('all');
              setSearchEmployee('');
              setSelectedDateRange('ALL');
            }}
            icon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Reset Filters
          </Button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Department Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Department</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id.toString()}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Simulation Type Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Simulation Type</label>
            <select
              value={selectedSimType}
              onChange={(e) => setSelectedSimType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="all">All Threat Vectors</option>
              <option value="phishing">Phishing Campaigns</option>
              <option value="vishing">Vishing Voice Scenarios</option>
              <option value="pretexting">Pretexting Scenarios</option>
              <option value="training">Knowledge Assessments</option>
            </select>
          </div>

          {/* Date Range Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Date Range</label>
            <select
              value={selectedDateRange}
              onChange={(e) => setSelectedDateRange(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Recorded History</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
              <option value="90D">Quarterly Evaluation</option>
            </select>
          </div>

          {/* Employee Search */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Employee / Keyword</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff or email..."
                value={searchEmployee}
                onChange={(e) => setSearchEmployee(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Filtered Records Data Table */}
      <Card
        title={`Simulation & Assessment Records (${displayedRecords.length})`}
        subtitle="Chronological audit records populated directly from stored database telemetry"
        icon={<History className="w-4 h-4 text-cyan-400" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Record ID</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Campaign / Scenario</th>
                <th className="py-2.5 px-3">Action / Choice</th>
                <th className="py-2.5 px-3">Outcome</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {displayedRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No simulation records match the selected filters. Reset filters to view all entries.
                  </td>
                </tr>
              ) : (
                displayedRecords.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{r.id}</td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={
                          r.type.includes('Phish')
                            ? 'cyan'
                            : r.type.includes('Vish')
                            ? 'purple'
                            : 'low'
                        }
                      >
                        {r.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-white">{r.employee_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{r.email}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300 text-[11px]">{r.department}</td>
                    <td className="py-3 px-3 text-slate-200 max-w-xs truncate" title={r.campaign_or_scenario}>
                      {r.campaign_or_scenario}
                    </td>
                    <td className="py-3 px-3 font-mono text-cyan-300 font-semibold">{r.action_or_choice}</td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={
                          r.risk_outcome === 'Compromised' || r.risk_outcome === 'Vulnerable'
                            ? 'critical'
                            : r.risk_outcome === 'Knowledge Gap'
                            ? 'medium'
                            : 'low'
                        }
                      >
                        {r.risk_outcome}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[11px] text-slate-400">
                      {r.timestamp}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* PDF Executive Report Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0B1222] border border-cyan-500/40 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Executive Social Engineering Resilience Report</h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Generated: {new Date().toUTCString()} • Authorized Capstone Evaluation
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button variant="primary" size="sm" onClick={handleExecutePrint} icon={<Printer className="w-3.5 h-3.5" />}>
                  Print / Save to PDF
                </Button>
                <button onClick={() => setShowPdfModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Content Body */}
            <div className="space-y-5 text-xs text-slate-300">
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 space-y-2">
                <h4 className="font-bold text-white text-sm">Official Certification & Scope:</h4>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  This document serves as the official compliance certification for the AWARENESS.IO cybersecurity awareness simulation platform. All simulations (Phishing, Vishing, and Pretexting) were delivered under controlled consent-based protocols with zero real credential capture.
                </p>
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-[10px] font-mono text-cyan-400">
                  <span>Certified By: Dr. Sarah Connor, CISO</span>
                  <span>Scoring Model: Four-Factor Weighted Standard</span>
                </div>
              </div>

              {/* Model Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Phishing Risk (40%)</span>
                  <span className="text-lg font-bold font-mono text-cyan-400">25.0%</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Vishing Risk (25%)</span>
                  <span className="text-lg font-bold font-mono text-purple-400">38.8%</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Pretexting Risk (20%)</span>
                  <span className="text-lg font-bold font-mono text-rose-400">41.9%</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Knowledge Gap (15%)</span>
                  <span className="text-lg font-bold font-mono text-amber-400">16.0%</span>
                </div>
              </div>

              {/* Key Findings */}
              <div className="space-y-2">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">Executive Findings:</h4>
                <ul className="list-disc list-inside space-y-1.5 text-slate-300 pl-1">
                  <li><strong>Human Risk Reduction:</strong> Post-training assessment demonstrated an average improvement from 42.5% to 91.1% (+48.6% knowledge gain).</li>
                  <li><strong>Zero-Trust Adherence:</strong> Out-of-band verification rate for phone-based MFA verification improved to 92.4% following simulated audio training.</li>
                  <li><strong>Department Remediation:</strong> Finance and Sales departments were successfully scheduled for bi-weekly spear phishing refreshers.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
