import React, { useState, useEffect } from 'react';
import {
  Send,
  PlusCircle,
  Play,
  Pause,
  CheckCircle2,
  Eye,
  Layers,
  BarChart2,
  RefreshCw,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { Card, Button, Badge, Modal } from '../components/common';
import { SafeEducationalLandingPage, CampaignDetailModal } from '../components/phishing';
import api, { CampaignData, TemplateData } from '../services/api';
import { Department, User } from '../types';
import { useAuth } from '../context/AuthContext';

export const CampaignManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [templates, setTemplates] = useState<TemplateData[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSafeLandingPageOpen, setIsSafeLandingPageOpen] = useState(false);
  const [selectedCampaignForDetail, setSelectedCampaignForDetail] = useState<CampaignData | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateData | null>(null);

  const [landingPageContext, setLandingPageContext] = useState<{
    campaignName: string;
    templateTitle: string;
    senderDomain: string;
    indicators: string[];
  }>({
    campaignName: '',
    templateTitle: '',
    senderDomain: '',
    indicators: [],
  });

  // Form state
  const [campaignName, setCampaignName] = useState('');
  const [campaignDescription, setCampaignDescription] = useState('');
  const [targetDeptId, setTargetDeptId] = useState<string>('ALL');
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(0);
  const [simulationStatus, setSimulationStatus] = useState<'active' | 'scheduled' | 'draft'>('active');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'campaigns' | 'templates'>('campaigns');

  const parseIndicators = (raw?: string): string[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch {
      return raw.split('\n').map((s) => s.trim()).filter(Boolean);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [camps, tpls, depts, usrs] = await Promise.all([
        api.getCampaigns(),
        api.getTemplates(),
        api.getDepartments(),
        api.getUsers({ role: 'employee' }),
      ]);
      setCampaigns(camps);
      setTemplates(tpls);
      setDepartments(depts);
      setEmployees(usrs);
      if (tpls.length > 0 && selectedTemplateId === 0) {
        setSelectedTemplateId(tpls[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load phishing campaigns and templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignName.trim() || !selectedTemplateId) return;

    setSubmitting(true);
    setError(null);
    try {
      await api.createCampaign({
        name: campaignName.trim(),
        description: campaignDescription.trim() || undefined,
        template_id: selectedTemplateId,
        target_department_id: targetDeptId === 'ALL' ? null : Number(targetDeptId),
        status: simulationStatus,
      });
      setCampaignName('');
      setCampaignDescription('');
      setIsCreateModalOpen(false);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to create campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLaunchCampaign = async (id: number) => {
    try {
      await api.launchCampaign(id);
      await loadData();
      setSelectedCampaignForDetail((prev) => (prev && prev.id === id ? { ...prev, status: 'active' } : prev));
    } catch (err: any) {
      setError(err?.message || 'Failed to launch campaign.');
    }
  };

  const handlePauseCampaign = async (id: number) => {
    try {
      await api.pauseCampaign(id);
      await loadData();
      setSelectedCampaignForDetail((prev) => (prev && prev.id === id ? { ...prev, status: 'paused' } : prev));
    } catch (err: any) {
      setError(err?.message || 'Failed to pause campaign.');
    }
  };

  const handleCompleteCampaign = async (id: number) => {
    try {
      await api.completeCampaign(id);
      await loadData();
      setSelectedCampaignForDetail((prev) => (prev && prev.id === id ? { ...prev, status: 'completed' } : prev));
    } catch (err: any) {
      setError(err?.message || 'Failed to complete campaign.');
    }
  };

  const handleDeleteCampaign = async (camp: CampaignData) => {
    if (!window.confirm(`Delete campaign "${camp.name}" and its telemetry?`)) return;
    try {
      await api.deleteCampaign(camp.id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete campaign.');
    }
  };

  const handleRecordClick = async (campaignId: number, templateId?: number) => {
    const targetEmail = employees[0]?.email || user?.email || 'employee@awareness.io';
    try {
      await api.recordCampaignEvent(campaignId, 'clicked', targetEmail);
      await loadData();
      const tpl = templates.find((t) => t.id === templateId) || templates[0];
      if (tpl) {
        handleTriggerSafeLanding(tpl);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to record click event.');
    }
  };

  const handleRecordReport = async (campaignId: number) => {
    const targetEmail = employees[0]?.email || user?.email || 'employee@awareness.io';
    try {
      await api.recordCampaignEvent(campaignId, 'reported', targetEmail);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to record report event.');
    }
  };

  const handleTriggerSafeLanding = (template: TemplateData) => {
    setLandingPageContext({
      campaignName: 'Simulated Phishing Link Triggered',
      templateTitle: template.title,
      senderDomain: template.sender_email.split('@')[1] || 'deceptive-domain.com',
      indicators: parseIndicators(template.indicators_of_compromise),
    });
    setIsSafeLandingPageOpen(true);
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

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Module 1: Phishing Simulation &amp; Campaign Engine</h2>
            <p className="text-xs text-slate-400">
              Orchestrate internal campaigns, inspect email templates, and track database delivery, click &amp; report rates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab(activeTab === 'campaigns' ? 'templates' : 'campaigns')}
            icon={<Layers className="w-3.5 h-3.5" />}
          >
            {activeTab === 'campaigns' ? `Browse Templates (${templates.length})` : 'View Campaigns'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            icon={<PlusCircle className="w-3.5 h-3.5" />}
          >
            Create Campaign
          </Button>
        </div>
      </div>

      {/* View 1: Campaigns */}
      {activeTab === 'campaigns' && (
        <Card
          title={`Phishing Simulation Campaigns (${campaigns.length})`}
          subtitle="Click Rate = Clicked / Delivered • Report Rate = Reported / Delivered • Interaction Rate = Interacted / Delivered"
          icon={<BarChart2 className="w-4 h-4 text-cyan-400" />}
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
                  <th className="pb-3 font-semibold">Campaign Name</th>
                  <th className="pb-3 font-semibold">Template</th>
                  <th className="pb-3 font-semibold">Target Cohort</th>
                  <th className="pb-3 font-semibold text-center">Status</th>
                  <th className="pb-3 font-semibold text-center">Delivered</th>
                  <th className="pb-3 font-semibold text-center">Click Rate</th>
                  <th className="pb-3 font-semibold text-center">Report Rate</th>
                  <th className="pb-3 font-semibold text-center">Interaction</th>
                  <th className="pb-3 font-semibold text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      Loading campaigns from database...
                    </td>
                  </tr>
                ) : campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      No campaigns created yet. Click "Create Campaign" to start.
                    </td>
                  </tr>
                ) : (
                  campaigns.map((camp) => {
                    const delivered = camp.delivered_count;
                    const clicked = camp.clicked_count;
                    const reported = camp.reported_count;
                    const clickRate = delivered > 0 ? ((clicked / delivered) * 100).toFixed(1) : '0.0';
                    const reportRate = delivered > 0 ? ((reported / delivered) * 100).toFixed(1) : '0.0';
                    const interactionRate = delivered > 0 ? Math.min(((clicked + reported) / delivered) * 100, 100).toFixed(1) : '0.0';

                    return (
                      <tr key={camp.id} className="hover:bg-slate-900/40 transition">
                        <td className="py-3.5 font-bold text-white">
                          <div>{camp.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {new Date(camp.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3 text-cyan-300 font-medium">{camp.template_title || 'Template'}</td>
                        <td className="py-3 text-slate-300">
                          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px]">
                            {camp.target_department_name || 'All Departments'}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <Badge variant={camp.status === 'active' ? 'active' : camp.status === 'completed' ? 'completed' : 'draft'}>
                            {camp.status.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3 text-center font-mono font-semibold text-white">
                          {delivered} / {camp.total_targets}
                        </td>
                        <td className="py-3 text-center">
                          <span className="font-mono font-bold text-rose-400">{clickRate}%</span>
                          <span className="text-[10px] text-slate-500 block font-mono">({clicked})</span>
                        </td>
                        <td className="py-3 text-center">
                          <span className="font-mono font-bold text-emerald-400">{reportRate}%</span>
                          <span className="text-[10px] text-slate-500 block font-mono">({reported})</span>
                        </td>
                        <td className="py-3 text-center font-mono font-bold text-cyan-300">{interactionRate}%</td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            {camp.status !== 'active' && camp.status !== 'completed' && (
                              <button
                                onClick={() => handleLaunchCampaign(camp.id)}
                                className="p-1.5 rounded text-emerald-400 hover:bg-emerald-950/40 transition"
                                title="Launch Campaign"
                              >
                                <Play className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {camp.status === 'active' && (
                              <button
                                onClick={() => handlePauseCampaign(camp.id)}
                                className="p-1.5 rounded text-amber-400 hover:bg-amber-950/40 transition"
                                title="Pause Campaign"
                              >
                                <Pause className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {camp.status !== 'completed' && (
                              <button
                                onClick={() => handleCompleteCampaign(camp.id)}
                                className="p-1.5 rounded text-cyan-400 hover:bg-cyan-950/40 transition"
                                title="Complete Campaign"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedCampaignForDetail(camp)}
                              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
                              title="Campaign Details & Telemetry"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCampaign(camp)}
                              className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition"
                              title="Delete Campaign"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* View 2: Templates from Database */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {templates.map((tpl) => {
            const iocs = parseIndicators(tpl.indicators_of_compromise);
            return (
              <div
                key={tpl.id}
                className="p-5 rounded-xl border border-slate-800 bg-[#0D1526] flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant={tpl.difficulty === 'Hard' ? 'critical' : tpl.difficulty === 'Medium' ? 'medium' : 'low'}>
                      {tpl.difficulty}
                    </Badge>
                    <span className="text-[10px] font-mono text-cyan-400">{tpl.attack_vector}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{tpl.title}</h4>
                  <p className="text-[11px] text-slate-400 font-mono truncate">
                    From: {tpl.sender_name} &lt;{tpl.sender_email}&gt;
                  </p>
                  <p className="text-xs text-slate-300">Subject: {tpl.subject}</p>
                  {iocs.length > 0 && (
                    <ul className="text-[11px] text-slate-400 space-y-1 list-disc pl-4 pt-1">
                      {iocs.slice(0, 2).map((ioc, i) => (
                        <li key={i}>{ioc}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                  <Button variant="outline" size="sm" className="flex-1 justify-center" onClick={() => setPreviewTemplate(tpl)}>
                    Preview Email
                  </Button>
                  <Button variant="secondary" size="sm" className="flex-1 justify-center" onClick={() => handleTriggerSafeLanding(tpl)}>
                    Safe Landing
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Campaign Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Phishing Simulation Campaign"
        subtitle="Persists campaign and dispatches internal simulation records to database targets"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-medium text-slate-300">Campaign Name</label>
            <input
              type="text"
              required
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              placeholder="e.g., Q4 Finance Credential Security Audit"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-300">Description</label>
            <textarea
              rows={2}
              value={campaignDescription}
              onChange={(e) => setCampaignDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              placeholder="Scope and awareness objective..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-medium text-slate-300">Simulation Template</label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-slate-300">Target Department</label>
              <select
                value={targetDeptId}
                onChange={(e) => setTargetDeptId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-300">Initial Status</label>
            <select
              value={simulationStatus}
              onChange={(e) => setSimulationStatus(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="active">Launch Immediately (Active)</option>
              <option value="draft">Save as Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Create Campaign
            </Button>
          </div>
        </form>
      </Modal>

      {/* Template Preview Modal */}
      <Modal
        isOpen={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.title || 'Template Preview'}
        subtitle={`Sender: ${previewTemplate?.sender_name} <${previewTemplate?.sender_email}>`}
        maxWidth="lg"
      >
        {previewTemplate && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-400">Subject: </span>
              <span className="text-white font-semibold">{previewTemplate.subject}</span>
            </div>
            <div
              className="rounded-lg bg-white text-slate-900 overflow-hidden"
              dangerouslySetInnerHTML={{ __html: previewTemplate.body_html }}
            />
          </div>
        )}
      </Modal>

      {/* Campaign Detail Modal */}
      <CampaignDetailModal
        isOpen={!!selectedCampaignForDetail}
        onClose={() => setSelectedCampaignForDetail(null)}
        campaign={selectedCampaignForDetail}
        onLaunch={handleLaunchCampaign}
        onPause={handlePauseCampaign}
        onComplete={handleCompleteCampaign}
        onSimulateClick={(id) => handleRecordClick(id, selectedCampaignForDetail?.template_id)}
        onSimulateReport={handleRecordReport}
        onViewTemplate={(camp) => {
          const tpl = templates.find((t) => t.id === camp.template_id);
          if (tpl) setPreviewTemplate(tpl);
        }}
      />

      {/* Safe Educational Landing Page Modal */}
      {isSafeLandingPageOpen && (
        <SafeEducationalLandingPage
          onDismiss={() => setIsSafeLandingPageOpen(false)}
          campaignName={landingPageContext.campaignName}
          templateTitle={landingPageContext.templateTitle}
          senderDomain={landingPageContext.senderDomain}
          indicators={landingPageContext.indicators}
        />
      )}
    </div>
  );
};
