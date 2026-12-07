import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Download,
  Edit2,
} from 'lucide-react';
import { Card, Button, Badge, Modal } from '../components/common';
import api from '../services/api';
import { User, Department } from '../types';

interface EnrichedEmployee extends User {
  department_name: string;
  composite_risk_score: number;
  risk_level: string;
  phishing_risk: number;
  vishing_risk: number;
}

export const EmployeeManagementPage: React.FC = () => {
  const [employees, setEmployees] = useState<EnrichedEmployee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add / Edit Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<EnrichedEmployee | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    department_id: '',
    job_title: '',
    role: 'employee',
  });

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersData, deptsData, riskModel] = await Promise.all([
        api.getUsers(),
        api.getDepartments(),
        api.getRiskModelAnalytics(),
      ]);

      setDepartments(deptsData);
      const deptMap = new Map<number, string>();
      deptsData.forEach((d) => deptMap.set(d.id, d.name));

      const riskMap = new Map<number, any>();
      (riskModel?.employee_risks || []).forEach((r: any) => riskMap.set(r.user_id, r));

      const enriched: EnrichedEmployee[] = usersData.map((u) => {
        const r = riskMap.get(u.id);
        return {
          ...u,
          department_name: u.department_id ? deptMap.get(u.department_id) || 'General' : 'General',
          composite_risk_score: r ? r.composite_risk_score : 0,
          risk_level: r ? r.risk_level : u.role === 'admin' ? 'Admin' : 'Low Risk',
          phishing_risk: r ? r.phishing_risk : 0,
          vishing_risk: r ? r.vishing_risk : 0,
        };
      });

      setEmployees(enriched);
      if (deptsData.length > 0 && !formData.department_id) {
        setFormData((prev) => ({ ...prev, department_id: String(deptsData[0].id) }));
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load personnel directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.job_title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'All' || emp.department_name === departmentFilter;
    const matchesRisk =
      riskFilter === 'All' || emp.risk_level.toLowerCase().includes(riskFilter.toLowerCase());
    return matchesSearch && matchesDept && matchesRisk;
  });

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormError(null);
    setFormData({
      full_name: '',
      email: '',
      password: '',
      department_id: departments[0] ? String(departments[0].id) : '',
      job_title: '',
      role: 'employee',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (emp: EnrichedEmployee) => {
    setEditingUser(emp);
    setFormError(null);
    setFormData({
      full_name: emp.full_name,
      email: emp.email,
      password: '',
      department_id: emp.department_id ? String(emp.department_id) : '',
      job_title: emp.job_title || '',
      role: emp.role,
    });
    setIsAddModalOpen(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.full_name.trim() || !formData.email.trim()) {
      setFormError('Full name and email are required.');
      return;
    }

    if (!editingUser && formData.password.length < 8) {
      setFormError('Password must be at least 8 characters long for new accounts.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        await api.updateUser(editingUser.id, {
          full_name: formData.full_name.trim(),
          department_id: formData.department_id ? Number(formData.department_id) : undefined,
          job_title: formData.job_title.trim() || 'Staff Member',
          role: formData.role,
          password: formData.password ? formData.password : undefined,
        });
      } else {
        await api.createUser({
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          department_id: formData.department_id ? Number(formData.department_id) : undefined,
          job_title: formData.job_title.trim() || 'Staff Member',
          role: formData.role,
        });
      }
      setIsAddModalOpen(false);
      await loadData();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save user record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (emp: EnrichedEmployee) => {
    if (!window.confirm(`Delete user ${emp.full_name} (${emp.email}) from the database?`)) {
      return;
    }
    try {
      await api.deleteUser(emp.id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete user.');
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Full Name', 'Email', 'Role', 'Department', 'Job Title', 'Phishing Risk', 'Vishing Risk', 'Composite Score', 'Classification'];
    const rows = filteredEmployees.map((e) => [
      e.id,
      `"${e.full_name}"`,
      e.email,
      e.role,
      `"${e.department_name}"`,
      `"${e.job_title || ''}"`,
      e.phishing_risk,
      e.vishing_risk,
      e.composite_risk_score,
      `"${e.risk_level}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `awareness_employees_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadData} icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Employee Directory &amp; Risk Roster</h2>
            <p className="text-xs text-slate-400">
              Manage database user accounts, department assignments, and calculated risk tiers.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} icon={<Download className="w-3.5 h-3.5" />}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" onClick={handleOpenCreate} icon={<UserPlus className="w-3.5 h-3.5" />}>
            Add Employee
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or job title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0D1526] border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="sm:col-span-4 flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full py-2 px-3 rounded-lg bg-[#0D1526] border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="All">Dept: All</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                Dept: {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="w-full py-2 px-3 rounded-lg bg-[#0D1526] border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="All">Risk: All Tiers</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <Card
        title={`Registered Personnel (${filteredEmployees.length})`}
        subtitle="Live database records synchronized with the risk assessment engine"
        action={
          <Button variant="ghost" size="sm" onClick={loadData} loading={loading} icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Refresh
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-3 font-semibold">Employee</th>
                <th className="pb-3 font-semibold">Role &amp; Dept</th>
                <th className="pb-3 font-semibold text-center">Phish Risk</th>
                <th className="pb-3 font-semibold text-center">Vish Risk</th>
                <th className="pb-3 font-semibold text-center">Composite Score</th>
                <th className="pb-3 font-semibold text-center">Tier</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading employee records...
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No matching personnel found.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3.5">
                      <div className="font-bold text-white">{emp.full_name}</div>
                      <div className="text-[11px] text-slate-400">{emp.email}</div>
                    </td>
                    <td className="py-3">
                      <div className="text-slate-200 font-medium">{emp.department_name}</div>
                      <div className="text-[11px] text-slate-500">
                        {emp.job_title || 'Staff'} • <span className="uppercase">{emp.role}</span>
                      </div>
                    </td>
                    <td className="py-3 text-center font-mono text-cyan-300">{emp.phishing_risk}%</td>
                    <td className="py-3 text-center font-mono text-purple-300">{emp.vishing_risk}%</td>
                    <td className="py-3 text-center font-mono font-bold text-white">{emp.composite_risk_score}</td>
                    <td className="py-3 text-center">
                      <Badge
                        variant={
                          emp.risk_level === 'High Risk'
                            ? 'critical'
                            : emp.risk_level === 'Medium Risk'
                            ? 'medium'
                            : emp.role === 'admin'
                            ? 'purple'
                            : 'low'
                        }
                      >
                        {emp.risk_level}
                      </Badge>
                    </td>
                    <td className="py-3 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(emp)}
                        className="p-1.5 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition"
                        title="Edit user"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(emp)}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingUser ? `Edit User: ${editingUser.full_name}` : 'Create New User Account'}
        subtitle="Persists directly to the relational database with Bcrypt password hashing"
      >
        <form onSubmit={handleSaveEmployee} className="space-y-4 text-xs">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300">
              {formError}
            </div>
          )}

          <div className="space-y-1">
            <label className="font-medium text-slate-300">Full Name</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              placeholder="Alex Rivera"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-300">Email Address</label>
            <input
              type="email"
              required
              disabled={!!editingUser}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white disabled:opacity-60 focus:outline-none focus:border-cyan-400"
              placeholder="alex@company.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-medium text-slate-300">Department</label>
              <select
                value={formData.department_id}
                onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-slate-300">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="employee">Employee</option>
                <option value="analyst">Security Analyst</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-300">Job Title</label>
            <input
              type="text"
              value={formData.job_title}
              onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              placeholder="Financial Analyst"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-300">
              {editingUser ? 'New Password (leave blank to keep current)' : 'Initial Password (min. 8 chars)'}
            </label>
            <input
              type="password"
              required={!editingUser}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              {editingUser ? 'Save Changes' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
