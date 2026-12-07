import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Shield,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Server,
  Save,
  KeyRound,
} from 'lucide-react';
import { Card, Button } from '../components/common';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { SystemHealth } from '../types';

export const SettingsPage: React.FC = () => {
  const { role } = useAuth();

  // Platform settings (persisted in DB)
  const [zeroCredHarvesting, setZeroCredHarvesting] = useState(true);
  const [authorizedDomainsOnly, setAuthorizedDomainsOnly] = useState(true);
  const [voiceSynthesisRate, setVoiceSynthesisRate] = useState('0.95');
  const [auditRetentionDays, setAuditRetentionDays] = useState('90');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Health diagnostics
  const [health, setHealth] = useState<SystemHealth | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    api.getSystemSettings()
      .then((s) => {
        setZeroCredHarvesting(s.zero_credential_harvesting);
        setAuthorizedDomainsOnly(s.authorized_domains_only);
        setVoiceSynthesisRate(s.voice_synthesis_rate);
        setAuditRetentionDays(s.audit_retention_days);
      })
      .catch(() => {});

    api.getHealth()
      .then((h) => setHealth(h))
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage(null);
    setSettingsError(null);
    try {
      await api.updateSystemSettings({
        zero_credential_harvesting: zeroCredHarvesting,
        authorized_domains_only: authorizedDomainsOnly,
        voice_synthesis_rate: voiceSynthesisRate,
        audit_retention_days: auditRetentionDays,
      });
      setSettingsMessage('Governance parameters saved to database.');
    } catch (err: any) {
      setSettingsError(err?.message || 'Unable to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    if (newPassword.length < 8) {
      setPwErr('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwErr('New password confirmation does not match.');
      return;
    }

    setPwLoading(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setPwMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setPwErr(err?.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0B1222]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Platform Governance &amp; Account Security</h2>
            <p className="text-xs text-slate-400">
              Manage database-persisted simulation policies, personal credentials, and environment diagnostics.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Governance Form (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card
            title="Simulation Guardrails & Security Policies"
            subtitle={role === 'admin' ? 'Changes persist directly to database system_settings table' : 'Read-only view (Admin privileges required to modify)'}
            icon={<Shield className="w-4 h-4 text-cyan-400" />}
          >
            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              {settingsError && (
                <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>{settingsError}</span>
                </div>
              )}

              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Zero Credential Harvesting Enforcement</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Simulation landing pages permanently block and discard password field input.
                  </div>
                </div>
                <input
                  type="checkbox"
                  disabled={role !== 'admin'}
                  checked={zeroCredHarvesting}
                  onChange={(e) => setZeroCredHarvesting(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700"
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Restrict Simulation Scope to Authorized Personnel</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Limits campaigns strictly to enrolled internal accounts.
                  </div>
                </div>
                <input
                  type="checkbox"
                  disabled={role !== 'admin'}
                  checked={authorizedDomainsOnly}
                  onChange={(e) => setAuthorizedDomainsOnly(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700"
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Vishing Speech Synthesis Rate</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Default voice playback speed for Web Speech audio simulations.
                  </div>
                </div>
                <select
                  disabled={role !== 'admin'}
                  value={voiceSynthesisRate}
                  onChange={(e) => setVoiceSynthesisRate(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                >
                  <option value="0.85">0.85x (Deliberate)</option>
                  <option value="0.95">0.95x (Standard)</option>
                  <option value="1.10">1.10x (Urgent)</option>
                </select>
              </div>

              <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1222] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Audit Log Retention Policy</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Compliance retention window for simulation and login audit logs.
                  </div>
                </div>
                <select
                  disabled={role !== 'admin'}
                  value={auditRetentionDays}
                  onChange={(e) => setAuditRetentionDays(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                >
                  <option value="30">30 Days</option>
                  <option value="90">90 Days</option>
                  <option value="365">365 Days</option>
                </select>
              </div>

              {role === 'admin' && (
                <div className="pt-2 flex items-center justify-between">
                  {settingsMessage ? (
                    <span className="text-emerald-400 font-medium flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{settingsMessage}</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  <Button type="submit" variant="primary" size="sm" loading={savingSettings} icon={<Save className="w-3.5 h-3.5" />}>
                    Save Platform Settings
                  </Button>
                </div>
              )}
            </form>
          </Card>
        </div>

        {/* Account Password & Diagnostics (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            title="Account Password Security"
            subtitle="Update your current login password"
            icon={<KeyRound className="w-4 h-4 text-purple-400" />}
          >
            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              {pwErr && (
                <div className="p-2.5 rounded bg-rose-950/40 border border-rose-500/40 text-rose-300">
                  {pwErr}
                </div>
              )}
              {pwMsg && (
                <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-500/40 text-emerald-300">
                  {pwMsg}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">New Password (min. 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm" loading={pwLoading} icon={<Lock className="w-3.5 h-3.5" />}>
                Update Password
              </Button>
            </form>
          </Card>

          <Card
            title="Environment & Database Health"
            subtitle="Live backend connectivity check"
            icon={<Server className="w-4 h-4 text-cyan-400" />}
          >
            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">API Status:</span>
                <span className={health?.status === 'online' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {health?.status?.toUpperCase() || 'CHECKING...'}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Database Engine:</span>
                <span className="text-cyan-400 font-bold">{health?.database_engine || 'SQLAlchemy'}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">DB Health:</span>
                <span className="text-emerald-400 font-bold">{health?.database || 'Unknown'}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
