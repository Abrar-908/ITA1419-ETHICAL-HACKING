import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  Flag,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  GraduationCap,
  ArrowRight,
  Send,
  MailWarning,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { Card, StatCard, Badge, Button, Modal } from '../components/common';
import { SafeEducationalLandingPage } from '../components/phishing';
import { useAuth } from '../context/AuthContext';
import { ScreenType } from '../components/layout/Sidebar';
import api, { EmployeeSummaryData, PhishingInboxItem } from '../services/api';

interface EmployeeDashboardProps {
  onNavigate: (screen: ScreenType) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<EmployeeSummaryData | null>(null);
  const [inbox, setInbox] = useState<PhishingInboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeEmail, setActiveEmail] = useState<PhishingInboxItem | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [safeLandingCtx, setSafeLandingCtx] = useState<{
    campaignName: string;
    templateTitle: string;
    senderDomain: string;
    indicators: string[];
  } | null>(null);

  const loadEmployeeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sum, items] = await Promise.all([
        api.getEmployeeSummary(),
        api.getMyPhishingInbox(),
      ]);
      setSummary(sum);
      setInbox(items);
    } catch (err: any) {
      setError(err?.message || 'Unable to load your security awareness profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployeeData();
  }, []);

  const handleReportSimulation = async (item: PhishingInboxItem) => {
    if (!user) return;
    setActionBusy(true);
    try {
      await api.recordCampaignEvent(item.campaign_id, 'reported', user.email);
      setFeedbackBanner(`Reported "${item.subject}" as suspicious. Your defense score has been updated.`);
      setActiveEmail(null);
      await loadEmployeeData();
    } catch (err: any) {
      setError(err?.message || 'Failed to record phishing report.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleInspectLink = async (item: PhishingInboxItem) => {
    if (!user) return;
    setActionBusy(true);
    try {
      await api.recordCampaignEvent(item.campaign_id, 'clicked', user.email);
      setActiveEmail(null);
      setSafeLandingCtx({
        campaignName: item.campaign_name,
        templateTitle: item.template_title,
        senderDomain: item.sender_email.split('@')[1] || 'unknown-domain',
        indicators: item.indicators,
      });
      await loadEmployeeData();
    } catch (err: any) {
      setError(err?.message || 'Failed to record interaction.');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadEmployeeData} icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {feedbackBanner && (
        <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{feedbackBanner}</span>
          </div>
          <button onClick={() => setFeedbackBanner(null)} className="text-emerald-400 hover:text-white text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Top Welcome Banner */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0D1526] via-[#0B1222] to-[#070B14] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 shadow-cyber-cyan">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">Welcome back, {user?.full_name}</h2>
              <Badge variant={summary?.risk_level === 'High Risk' ? 'critical' : summary?.risk_level === 'Medium Risk' ? 'medium' : 'safe'}>
                {summary?.risk_level || 'Evaluating'}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Department: <span className="text-slate-200">{summary?.department_name || 'Organization'}</span> • Personal resilience metrics computed live from your database records.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadEmployeeData}
          loading={loading}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh Status
        </Button>
      </div>

      {/* 4 Personal Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Awareness Score"
          value={summary ? `${summary.awareness_score} / 100` : '—'}
          icon={Award}
          subtitle={`Risk Index: ${summary?.composite_risk_score ?? 0}/100`}
          accentColor="emerald"
        />
        <StatCard
          title="Training Modules"
          value={summary ? `${summary.completed_modules} / ${summary.total_modules}` : '—'}
          icon={GraduationCap}
          subtitle={summary?.latest_quiz_score !== null && summary?.latest_quiz_score !== undefined ? `Latest Quiz: ${summary.latest_quiz_score}%` : 'No quiz submitted yet'}
          accentColor="cyan"
        />
        <StatCard
          title="Phishing Reported"
          value={summary?.simulations_reported ?? 0}
          icon={Flag}
          subtitle={`${summary?.simulations_clicked ?? 0} clicked • ${summary?.simulations_delivered ?? 0} delivered`}
          accentColor="purple"
        />
        <StatCard
          title="Vishing Scenarios"
          value={summary ? `${summary.scenarios_passed} / ${summary.scenarios_completed}` : '—'}
          icon={PhoneCall}
          subtitle="Safe calls handled"
          accentColor="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Simulation Inbox & Assignments (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title={`Active Simulation Inbox (${inbox.length})`}
            subtitle="Inspect messages targeting your department: report phishing or evaluate links safely"
            icon={<MailWarning className="w-4 h-4 text-cyan-400" />}
          >
            {inbox.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No active phishing simulations are currently assigned to your department.
              </div>
            ) : (
              <div className="space-y-3">
                {inbox.map((item) => (
                  <div
                    key={item.campaign_id}
                    className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-white">{item.subject}</span>
                        {item.already_reported && <Badge variant="low">Reported</Badge>}
                        {item.already_clicked && !item.already_reported && <Badge variant="critical">Link Clicked</Badge>}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        From: <span className="font-mono text-slate-300">{item.sender_name} &lt;{item.sender_email}&gt;</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setActiveEmail(item)}>
                      Inspect Message
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="Required Training & Assessments"
            subtitle="Complete these interactive modules to strengthen your security score"
            icon={<GraduationCap className="w-4 h-4 text-cyan-400" />}
          >
            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white">Pretexting &amp; Vishing Voice Scenarios</span>
                      <Badge variant="purple">Module 2</Badge>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Practice detecting urgent MFA and banking impersonation over simulated voice calls.
                    </p>
                  </div>
                </div>
                <Button variant="secondary" size="sm" onClick={() => onNavigate('vishing')} icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Open
                </Button>
              </div>

              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white">5-Question Awareness Quiz &amp; Labs</span>
                      <Badge variant="low">Module 3</Badge>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Complete training guides, inspect fake login pages, and pass your security quiz.
                    </p>
                  </div>
                </div>
                <Button variant="primary" size="sm" onClick={() => onNavigate('training')} icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Start
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Security Quick Guidelines (5 cols) */}
        <div className="lg:col-span-5">
          <Card
            title="Red Flag Checklist: Social Engineering"
            subtitle="Core verification practices for unexpected emails and calls"
            icon={<AlertCircle className="w-4 h-4 text-amber-400" />}
          >
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-1">
                <div className="font-semibold text-rose-400">Rule 1: Never Share MFA Codes</div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Legitimate IT staff will never ask for an SMS code, authenticator OTP, or unsolicited MFA push approval.
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-1">
                <div className="font-semibold text-amber-400">Rule 2: Inspect the Exact Domain Name</div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Watch for character swaps (`micros0ft-portal.net`) and deceptive subdomains before entering credentials.
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-800 bg-[#0B1222] space-y-1">
                <div className="font-semibold text-cyan-400">Rule 3: Verify Out-of-Band</div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Independently verify urgent wire, HR, or password requests using official internal directory contacts.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Inspect Email Modal */}
      <Modal
        isOpen={!!activeEmail}
        onClose={() => setActiveEmail(null)}
        title={activeEmail?.subject || 'Simulated Email'}
        subtitle={`From: ${activeEmail?.sender_name} <${activeEmail?.sender_email}>`}
        maxWidth="lg"
        footer={
          activeEmail && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveEmail(null)}>
                Close
              </Button>
              <Button
                variant="outline"
                size="sm"
                loading={actionBusy}
                onClick={() => handleInspectLink(activeEmail)}
                icon={<Send className="w-3.5 h-3.5" />}
              >
                Click Simulated Link
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={actionBusy}
                onClick={() => handleReportSimulation(activeEmail)}
                icon={<Flag className="w-3.5 h-3.5" />}
              >
                Report Phishing
              </Button>
            </div>
          )
        }
      >
        {activeEmail && (
          <div className="space-y-4 text-xs">
            <div
              className="rounded-lg bg-white text-slate-900 overflow-hidden"
              dangerouslySetInnerHTML={{ __html: activeEmail.body_html }}
            />
          </div>
        )}
      </Modal>

      {/* Safe Educational Landing Page Modal */}
      {safeLandingCtx && (
        <SafeEducationalLandingPage
          onDismiss={() => setSafeLandingCtx(null)}
          campaignName={safeLandingCtx.campaignName}
          templateTitle={safeLandingCtx.templateTitle}
          senderDomain={safeLandingCtx.senderDomain}
          indicators={safeLandingCtx.indicators}
        />
      )}
    </div>
  );
};
