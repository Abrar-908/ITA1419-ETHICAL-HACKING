import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  PieChart as PieChartIcon,
  ShieldAlert,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  Layers,
  Activity,
  Download,
  Shield,
  HelpCircle,
  Building,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { Card, Button, Badge, StatCard } from '../components/common';
import { api } from '../services/api';

export const RiskAnalyticsPage: React.FC = () => {
  const [riskData, setRiskData] = useState<any>(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [selectedRiskTier, setSelectedRiskTier] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    api.getRiskModelAnalytics()
      .then((data) => {
        if (data) setRiskData(data);
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load risk model analytics.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Four-factor breakdown weights
  const factorWeights = [
    { name: 'Phishing Susceptibility', weight: '40%', score: riskData?.overall?.phishing_susceptibility ?? 0, color: '#38BDF8' },
    { name: 'Vishing Susceptibility', weight: '25%', score: riskData?.overall?.vishing_susceptibility ?? 0, color: '#A855F7' },
    { name: 'Pretexting Susceptibility', weight: '20%', score: riskData?.overall?.pretexting_susceptibility ?? 0, color: '#F43F5E' },
    { name: 'Knowledge Weakness (100 - Score)', weight: '15%', score: riskData?.overall?.knowledge_weakness ?? 0, color: '#F59E0B' },
  ];

  // Employee Risk Distribution for Donut Chart
  const distributionData = [
    { name: 'Low Risk (0–39)', value: riskData?.distribution?.low_risk?.count ?? 0, color: '#10B981' },
    { name: 'Medium Risk (40–69)', value: riskData?.distribution?.medium_risk?.count ?? 0, color: '#F59E0B' },
    { name: 'High Risk (70–100)', value: riskData?.distribution?.high_risk?.count ?? 0, color: '#F43F5E' },
  ];

  // Department matrix list from DB
  const departments = riskData?.department_risks || [];

  const filteredDepartments = departments.filter((d: any) => {
    const matchesDept = selectedDeptFilter === 'ALL' || d.department_name === selectedDeptFilter || d.department_code === selectedDeptFilter;
    const matchesTier = selectedRiskTier === 'ALL' || d.risk_level === selectedRiskTier;
    return matchesDept && matchesTier;
  });

  // Campaign timeline over time from DB
  const campaignTimeline = riskData?.campaign_performance || [];

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/30 text-xs text-rose-300 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Risk Assessment & Analytics Engine</h2>
            <p className="text-xs text-slate-400">
              Four-factor transparent cybersecurity risk quantification across phishing, vishing, pretexting, and knowledge assessments.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isLoading ? (
            <span className="text-xs font-mono text-slate-400">Computing live risk matrix...</span>
          ) : (
            <Badge variant="safe">Live DB Scoring Active</Badge>
          )}
        </div>
      </div>

      {/* Mathematical Model Formula Card */}
      <div className="p-4 rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/20 via-[#0B1222] to-slate-900 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-white text-xs flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Four-Factor Mathematical Risk Scoring Model</span>
          </span>
          <span className="font-mono text-[10px] text-cyan-300">Normalized Scale: 0 – 100</span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-cyan-300 text-center">
          Risk Score = (Phishing Risk × 0.40) + (Vishing Risk × 0.25) + (Pretexting Risk × 0.20) + ((100 - Knowledge Score) × 0.15)
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] text-slate-400 pt-1">
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span><strong>Low Risk:</strong> 0 – 39</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span><strong>Medium Risk:</strong> 40 – 69</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            <span><strong>High Risk:</strong> 70 – 100</span>
          </span>
        </div>
      </div>

      {/* 1. Overall Organizational Risk KPIs (Elements 1, 3, 4, 5, 6) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Overall Organization Risk"
          value={`${riskData?.overall?.organization_risk_score ?? 0} / 100`}
          change={riskData?.overall?.risk_level ?? 'Low Risk'}
          isPositive={(riskData?.overall?.organization_risk_score ?? 0) < 40}
          icon={Shield}
          accentColor="emerald"
        />
        <StatCard
          title="Phishing Susceptibility"
          value={`${riskData?.overall?.phishing_susceptibility ?? 0}%`}
          change="Weight: 40%"
          icon={Activity}
          accentColor="cyan"
        />
        <StatCard
          title="Vishing Susceptibility"
          value={`${riskData?.overall?.vishing_susceptibility ?? 0}%`}
          change="Weight: 25%"
          icon={BarChart3}
          accentColor="purple"
        />
        <StatCard
          title="Pretexting Susceptibility"
          value={`${riskData?.overall?.pretexting_susceptibility ?? 0}%`}
          change="Weight: 20%"
          icon={ShieldAlert}
          accentColor="rose"
        />
        <StatCard
          title="Knowledge Weakness"
          value={`${riskData?.overall?.knowledge_weakness ?? 0}%`}
          change="Weight: 15% (100 - Score)"
          icon={UserCheck}
          accentColor="amber"
        />
      </div>

      {/* Grid: Attack Vectors & Employee Risk Distribution (Elements 5 & 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Factor Weights & Current Scores (5 cols) */}
        <div className="lg:col-span-5">
          <Card
            title="Risk Factor Weights & Current Averages"
            subtitle="Normalized mathematical factor distribution (Weights sum to 100%)"
            icon={<PieChartIcon className="w-4 h-4 text-cyan-400" />}
          >
            <div className="space-y-4 pt-2">
              {factorWeights.map((f, i) => (
                <div key={i} className="p-3 rounded-lg border border-slate-800 bg-[#070B14] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{f.name}</span>
                    <span className="font-mono text-cyan-400 font-bold">{f.weight}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>Factor Score: {f.score} / 100</span>
                    <span className="text-slate-500">Contribution: {(f.score * parseFloat(f.weight) / 100).toFixed(1)} pts</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${f.score}%`, backgroundColor: f.color }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Employee Risk Distribution Donut Chart (7 cols) */}
        <div className="lg:col-span-7">
          <Card
            title="Employee Risk Classification Distribution"
            subtitle="Personnel segmented by calculated four-factor risk score"
            icon={<UserCheck className="w-4 h-4 text-emerald-400" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0D1526', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                      itemStyle={{ color: '#E2E8F0' }}
                      formatter={(val: any) => [`${val} Employees`, 'Cohort Count']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3 text-xs pr-4">
                <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-950/20 space-y-1">
                  <div className="flex justify-between items-center font-bold text-emerald-400">
                    <span>Low Risk (0–39)</span>
                    <span className="font-mono text-sm">{distributionData[0].value} Staff</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Resilient to simulated attacks; high reporting rates.</div>
                </div>

                <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-950/20 space-y-1">
                  <div className="flex justify-between items-center font-bold text-amber-400">
                    <span>Medium Risk (40–69)</span>
                    <span className="font-mono text-sm">{distributionData[1].value} Staff</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Exhibits hesitation or clicked 1 simulation; targeted training assigned.</div>
                </div>

                <div className="p-3 rounded-lg border border-rose-500/30 bg-rose-950/20 space-y-1">
                  <div className="flex justify-between items-center font-bold text-rose-400">
                    <span>High Risk (70–100)</span>
                    <span className="font-mono text-sm">{distributionData[2].value} Staff</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Critical vulnerability; requires mandatory interactive coaching.</div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Grid: 8. Campaign Timeline & 9. Before-and-After Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Element 8: Campaign Performance Over Time (7 cols) */}
        <div className="lg:col-span-7">
          <Card
            title="Campaign Performance Timeline"
            subtitle="Click Rate drop and Report Rate rise across sequential internal simulations"
            icon={<TrendingDown className="w-4 h-4 text-emerald-400" />}
          >
            <div className="h-60 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={campaignTimeline} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0D1526', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#E2E8F0' }}
                  />
                  <Line type="monotone" dataKey="click_rate" name="Click Rate %" stroke="#F43F5E" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="report_rate" name="Report Rate %" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-center space-x-6 text-xs text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#F43F5E]" />
                <span>Click Rate (Downward trend = Success)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                <span>Report Rate (Upward trend = SOC Alerting)</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Element 9: Before-and-After Training Benchmark (5 cols) */}
        <div className="lg:col-span-5">
          <Card
            title="Before-and-After Training Benchmark"
            subtitle="Demonstrating measurable knowledge gain and human risk reduction"
            icon={<TrendingUp className="w-4 h-4 text-cyan-400" />}
          >
            <div className="space-y-4 pt-2 text-xs">
              <div className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Pre-Training Baseline Score</span>
                  <span className="font-mono text-rose-400 font-bold">{riskData?.before_after_training?.pre_training_score ?? 0}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${riskData?.before_after_training?.pre_training_score ?? 0}%` }}></div>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Post-Training Achievement Score</span>
                  <span className="font-mono text-emerald-400 font-bold">{riskData?.before_after_training?.post_training_score ?? 0}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${riskData?.before_after_training?.post_training_score ?? 0}%` }}></div>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-950/20 text-emerald-300 space-y-1">
                <div className="font-bold flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Knowledge Gain: +{riskData?.before_after_training?.knowledge_gain_delta ?? 0}%</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Relative human risk reduction rate of <strong>{riskData?.before_after_training?.relative_risk_reduction_pct ?? 0}%</strong> across assessed personnel.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 2. Department-Wise Risk Deep Dive Table (Element 2 with interactive filters) */}
      <Card
        title="Department-Wise Calculated Risk Matrix"
        subtitle="Transparent four-factor breakdown per organizational unit with interactive tier filters"
        icon={<Building className="w-4 h-4 text-cyan-400" />}
        action={
          <div className="flex items-center space-x-2">
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              <option value="Finance">Finance (FIN)</option>
              <option value="Human Resources">Human Resources (HR)</option>
              <option value="Engineering">Engineering (ENG)</option>
              <option value="Sales & Marketing">Sales & Marketing (MKT)</option>
              <option value="Operations">Operations (OPS)</option>
            </select>

            <select
              value={selectedRiskTier}
              onChange={(e) => setSelectedRiskTier(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Risk Tiers</option>
              <option value="Low Risk">Low Risk (0–39)</option>
              <option value="Medium Risk">Medium Risk (40–69)</option>
              <option value="High Risk">High Risk (70–100)</option>
            </select>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Staff</th>
                <th className="py-2.5 px-3">Phishing (40%)</th>
                <th className="py-2.5 px-3">Vishing (25%)</th>
                <th className="py-2.5 px-3">Pretexting (20%)</th>
                <th className="py-2.5 px-3">Weakness (15%)</th>
                <th className="py-2.5 px-3">Composite Score</th>
                <th className="py-2.5 px-3">Risk Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredDepartments.map((dept: any) => (
                <tr key={dept.department_code} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-3 font-bold text-white">
                    {dept.department_name} ({dept.department_code})
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-400">{dept.headcount}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{dept.phishing_risk}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{dept.vishing_risk}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{dept.pretexting_risk}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{dept.knowledge_weakness}</td>
                  <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                    {dept.composite_risk_score} / 100
                  </td>
                  <td className="py-3 px-3">
                    <Badge variant={dept.risk_level === 'High Risk' ? 'critical' : dept.risk_level === 'Medium Risk' ? 'medium' : 'low'}>
                      {dept.risk_level}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
