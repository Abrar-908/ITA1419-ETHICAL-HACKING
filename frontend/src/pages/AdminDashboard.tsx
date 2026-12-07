import React, { useState, useEffect } from 'react';
import {
  Users,
  Send,
  AlertTriangle,
  MousePointerClick,
  GraduationCap,
  Flag,
  Activity,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Cell,
} from 'recharts';
import { StatCard, Card, Badge, Button } from '../components/common';
import { ScreenType } from '../components/layout/Sidebar';
import api, {
  AnalyticsOverview,
  DepartmentMatrixItem,
  ActivityFeedItem,
} from '../services/api';

interface AdminDashboardProps {
  onNavigate: (screen: ScreenType) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [departments, setDepartments] = useState<DepartmentMatrixItem[]>([]);
  const [trends, setTrends] = useState<Array<{ label: string; date: string; clickRate: number; reportRate: number }>>([]);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([]);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, matrix, tr, acts, riskModel] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getDepartmentMatrix(),
        api.getBehavioralTrends(),
        api.getRecentActivities(6),
        api.getRiskModelAnalytics(),
      ]);
      setOverview(ov);
      setDepartments(matrix);
      setTrends(tr);
      setActivities(acts);

      const sortedEmployees = [...(riskModel?.employee_risks || [])].sort(
        (a, b) => b.composite_risk_score - a.composite_risk_score
      );
      setWatchlist(sortedEmployees.slice(0, 4));
    } catch (err: any) {
      setError(err?.message || 'Unable to load dashboard telemetry from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const getBarColor = (risk: number) => {
    if (risk >= 70) return '#F43F5E';
    if (risk >= 40) return '#F59E0B';
    return '#10B981';
  };

  if (loading && !overview) {
    return (
      <div className="p-12 text-center text-xs text-slate-400 font-mono">
        Loading live organizational security telemetry...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadDashboard} icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* Top Posture Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Security Operations Posture:{' '}
              <span className="text-cyan-400">
                {(overview?.average_risk_score ?? 0) >= 70
                  ? 'Elevated Risk'
                  : (overview?.average_risk_score ?? 0) >= 40
                  ? 'Moderate Risk'
                  : 'Resilient'}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Live database aggregation across {overview?.total_employees ?? 0} employees and{' '}
              {overview?.total_campaigns ?? 0} simulation campaigns.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadDashboard}
          loading={loading}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh Live Metrics
        </Button>
      </div>

      {/* 6 Core Stat KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Employees"
          value={overview?.total_employees ?? 0}
          icon={Users}
          subtitle="Active personnel in DB"
          accentColor="cyan"
        />
        <StatCard
          title="Total Campaigns"
          value={overview?.total_campaigns ?? 0}
          icon={Send}
          subtitle={`${overview?.active_campaigns ?? 0} active`}
          accentColor="purple"
        />
        <StatCard
          title="Avg Risk Score"
          value={`${overview?.average_risk_score ?? 0}/100`}
          icon={AlertTriangle}
          subtitle="4-factor weighted index"
          accentColor="amber"
        />
        <StatCard
          title="Phishing Click Rate"
          value={`${overview?.phishing_click_rate ?? 0}%`}
          icon={MousePointerClick}
          subtitle="Clicked / Delivered"
          accentColor="rose"
        />
        <StatCard
          title="Report Rate"
          value={`${overview?.suspicious_report_rate ?? 0}%`}
          icon={Flag}
          subtitle="Reported / Delivered"
          accentColor="emerald"
        />
        <StatCard
          title="Training Completed"
          value={`${overview?.training_completion_rate ?? 0}%`}
          icon={GraduationCap}
          subtitle={`${overview?.employees_trained_count ?? 0} passed quiz`}
          accentColor="cyan"
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Risk Distribution (7 cols) */}
        <div className="lg:col-span-7">
          <Card
            title="Department Risk Distribution"
            subtitle="Composite 4-factor risk score (0–100) computed per department"
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate('analytics')}>
                Full Matrix
              </Button>
            }
          >
            <div className="h-72 w-full">
              {departments.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No department telemetry found.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departments} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="code" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: '#F8FAFC', fontWeight: 700 }}
                    />
                    <Bar dataKey="riskScore" name="Risk Score" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {departments.map((entry, idx) => (
                        <Cell key={idx} fill={getBarColor(entry.riskScore)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </div>

        {/* Campaign Trends (5 cols) */}
        <div className="lg:col-span-5">
          <Card
            title="Campaign Click vs. Report Rates"
            subtitle="Historical campaign outcomes stored in database"
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate('campaigns')}>
                Campaigns
              </Button>
            }
          >
            <div className="h-60 w-full">
              {trends.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  Launch a campaign to populate performance trends.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: 8, fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="clickRate" name="Click Rate (%)" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.18} strokeWidth={2} />
                    <Area type="monotone" dataKey="reportRate" name="Report Rate (%)" stroke="#10B981" fill="#10B981" fillOpacity={0.18} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-rose-500/80" />
                <span className="text-slate-400">
                  Org Click Rate: <span className="text-white font-semibold">{overview?.phishing_click_rate ?? 0}%</span>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-emerald-500/80" />
                <span className="text-slate-400">
                  Org Report Rate: <span className="text-white font-semibold">{overview?.suspicious_report_rate ?? 0}%</span>
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom Row: Recent Simulation Activity & Risk Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card
            title="Recent Simulation Activities & Telemetry"
            subtitle="Live employee interactions logged in the database"
            icon={<Activity className="w-4 h-4 text-cyan-400" />}
            action={
              <Button variant="outline" size="sm" onClick={() => onNavigate('reports')}>
                View Full Audit Log
              </Button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Event Type</th>
                    <th className="pb-3 font-semibold">Employee</th>
                    <th className="pb-3 font-semibold">Department</th>
                    <th className="pb-3 font-semibold">Detail</th>
                    <th className="pb-3 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No simulation or assessment events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    activities.map((act) => (
                      <tr key={act.id} className="hover:bg-slate-900/40 transition">
                        <td className="py-3">
                          {act.type === 'click' && <Badge variant="critical">Link Clicked</Badge>}
                          {act.type === 'report' && <Badge variant="low">Email Reported</Badge>}
                          {act.type === 'launch' && <Badge variant="active">Simulation Event</Badge>}
                          {act.type === 'assessment' && <Badge variant="purple">Assessment</Badge>}
                        </td>
                        <td className="py-3 font-medium text-white">{act.user}</td>
                        <td className="py-3 text-slate-400">{act.department}</td>
                        <td className="py-3 text-slate-300 max-w-xs truncate">{act.detail}</td>
                        <td className="py-3 text-right font-mono text-slate-500">
                          {new Date(act.timestamp).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card
            title="Vulnerability Watchlist"
            subtitle="Highest calculated employee risk scores"
            icon={<AlertTriangle className="w-4 h-4 text-rose-400" />}
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate('employees')}>
                Manage
              </Button>
            }
          >
            <div className="space-y-3">
              {watchlist.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500">No employee risk profiles computed yet.</div>
              ) : (
                watchlist.map((emp) => (
                  <div
                    key={emp.user_id}
                    className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{emp.full_name}</div>
                      <div className="text-[11px] text-slate-400">
                        {emp.department_name} • {emp.job_title}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Phish {emp.phishing_risk}% • Vish {emp.vishing_risk}%
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-extrabold font-mono ${
                          emp.composite_risk_score >= 70
                            ? 'text-rose-400'
                            : emp.composite_risk_score >= 40
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {emp.composite_risk_score}
                      </span>
                      <span className="text-[10px] text-slate-500 block">{emp.risk_level}</span>
                    </div>
                  </div>
                ))
              )}

              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-center text-xs"
                  onClick={() => onNavigate('training')}
                >
                  Open Training Modules
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
