import React from 'react';
import {
  Send,
  Play,
  Pause,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Flag,
  MousePointerClick,
  Users,
  Activity,
  ArrowRight,
  Eye,
  Calendar
} from 'lucide-react';
import { Modal, Button, Badge } from '../common';
import { CampaignData } from '../../services/api';

interface CampaignDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: CampaignData | null;
  onLaunch: (id: number) => void;
  onPause: (id: number) => void;
  onComplete: (id: number) => void;
  onSimulateClick: (id: number) => void;
  onSimulateReport: (id: number) => void;
  onViewTemplate: (campaign: CampaignData) => void;
}

export const CampaignDetailModal: React.FC<CampaignDetailModalProps> = ({
  isOpen,
  onClose,
  campaign,
  onLaunch,
  onPause,
  onComplete,
  onSimulateClick,
  onSimulateReport,
  onViewTemplate,
}) => {
  if (!isOpen || !campaign) return null;

  const delivered = campaign.delivered_count;
  const clicked = campaign.clicked_count;
  const reported = campaign.reported_count;

  // Exact formulas required by prompt
  const clickRate = delivered > 0 ? ((clicked / delivered) * 100).toFixed(1) : '0.0';
  const reportRate = delivered > 0 ? ((reported / delivered) * 100).toFixed(1) : '0.0';
  const interactionRate = delivered > 0 ? (((clicked + reported) / delivered) * 100).toFixed(1) : '0.0';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={campaign.name}
      subtitle={`Phishing Simulation Campaign Detail & Telemetry • ID: CAM-${campaign.id}`}
      maxWidth="xl"
    >
      <div className="space-y-6 text-xs text-slate-300">
        {/* Status and Action Lifecycle Header */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Badge variant={campaign.status === 'active' ? 'active' : campaign.status === 'completed' ? 'completed' : 'draft'}>
              {campaign.status.toUpperCase()}
            </Badge>
            <span className="text-slate-400 font-mono text-[11px]">
              Created: {campaign.created_at}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {campaign.status !== 'active' && campaign.status !== 'completed' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onLaunch(campaign.id)}
                icon={<Play className="w-3.5 h-3.5" />}
              >
                Launch Simulation
              </Button>
            )}
            {campaign.status === 'active' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onPause(campaign.id)}
                icon={<Pause className="w-3.5 h-3.5" />}
              >
                Pause
              </Button>
            )}
            {campaign.status !== 'completed' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onComplete(campaign.id)}
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              >
                Complete Campaign
              </Button>
            )}
          </div>
        </div>

        {/* 3 Calculated Campaign Analytics Cards */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-xl bg-[#0D1526] border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Click Rate</span>
            <div className="text-2xl font-extrabold text-rose-400 font-mono my-1">{clickRate}%</div>
            <span className="text-[10px] text-slate-500 block">
              {clicked} of {delivered} targets clicked
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#0D1526] border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Report Rate</span>
            <div className="text-2xl font-extrabold text-emerald-400 font-mono my-1">{reportRate}%</div>
            <span className="text-[10px] text-slate-500 block">
              {reported} of {delivered} flagged cues
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#0D1526] border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Interaction Rate</span>
            <div className="text-2xl font-extrabold text-cyan-400 font-mono my-1">{interactionRate}%</div>
            <span className="text-[10px] text-slate-500 block">
              Total participants engaged
            </span>
          </div>
        </div>

        {/* Target and Template Attributes */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-xs font-bold text-white uppercase tracking-wider">Campaign Parameters:</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
            <div>
              <span className="text-slate-400 block">Target Department:</span>
              <span className="font-semibold text-white">{campaign.target_department_name || 'All Departments'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Attack Template:</span>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className="font-semibold text-cyan-300">{campaign.template_title}</span>
                <button
                  onClick={() => onViewTemplate(campaign)}
                  className="text-xs text-cyan-400 hover:underline inline-flex items-center space-x-0.5 ml-1"
                >
                  <Eye className="w-3 h-3" />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
            <div>
              <span className="text-slate-400 block">Total Target Headcount:</span>
              <span className="font-mono text-white">{campaign.total_targets} Authorized Employees</span>
            </div>
            <div>
              <span className="text-slate-400 block">Simulated Email Delivery:</span>
              <span className="font-mono text-emerald-400">{delivered} / {campaign.total_targets} Delivered</span>
            </div>
          </div>
        </div>

        {/* Live Simulation Trigger Controls */}
        <div className="p-4 rounded-xl border border-cyan-800/40 bg-cyan-950/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300">Live Controlled Telemetry Triggers:</span>
            <span className="text-[10px] text-slate-400 font-mono">Zero Credential Collection</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Use these controls during demonstration to simulate employee reactions and verify that analytics, risk scores, and audit trails respond dynamically:
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button
              variant="danger"
              size="sm"
              onClick={() => onSimulateClick(campaign.id)}
              icon={<MousePointerClick className="w-3.5 h-3.5" />}
            >
              Simulate Participant Link Click (+Click)
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={() => onSimulateReport(campaign.id)}
              icon={<Flag className="w-3.5 h-3.5" />}
            >
              Simulate "Report Phishing" Action (+Report)
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
