import React from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Lock,
  ExternalLink,
  ArrowRight,
  Info,
  ShieldCheck,
  Eye,
  Flag
} from 'lucide-react';
import { Button, Card, Badge } from '../common';

interface SafeEducationalLandingPageProps {
  campaignName?: string;
  templateTitle?: string;
  senderDomain?: string;
  indicators?: string[];
  onDismiss: () => void;
}

export const SafeEducationalLandingPage: React.FC<SafeEducationalLandingPageProps> = ({
  campaignName = "Q4 Security Awareness Simulation",
  templateTitle = "Fake Password-Expiry Notification",
  senderDomain = "micros0ft-portal.net",
  indicators = [
    "Lookalike domain containing digit '0' ('micros0ft-portal.net' instead of 'microsoft.com')",
    "Manufactured artificial deadline ('account will expire in 2 hours')",
    "Unsolicited request to enter your corporate credentials on an external website",
    "Missing Extended Validation (EV) corporate certificate"
  ],
  onDismiss,
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 flex items-center justify-center animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-2xl border border-rose-500/40 bg-[#0B1222] shadow-2xl overflow-hidden my-8">
        {/* Warning Banner Header */}
        <div className="bg-gradient-to-r from-rose-950 via-rose-900 to-[#0B1222] p-6 border-b border-rose-800/50 flex items-start space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 flex-shrink-0 shadow-cyber-danger">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold tracking-wide">
                CONTROLLED SECURITY SIMULATION
              </span>
              <span className="text-xs text-slate-400 font-mono">Telemetry Event: LINK_CLICKED</span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              Security Alert: You Clicked a Simulated Phishing Link!
            </h2>
            <p className="text-xs text-rose-200/90 leading-relaxed">
              Do not panic. This was an authorized cybersecurity simulation designed to help you recognize real social engineering threats.
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 space-y-6">
          {/* Safety Reassurance Box */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 flex items-start space-x-3 text-xs text-emerald-300">
            <ShieldCheck className="w-5 h-5 flex-shrink-0 text-emerald-400 mt-0.5" />
            <div className="space-y-1">
              <strong className="block text-emerald-400 font-semibold text-sm">Your Account & System Are Safe</strong>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Zero passwords, OTPs, or corporate tokens were captured or stored. This exercise is strictly educational and part of our organization's proactive cybersecurity defense program.
              </p>
            </div>
          </div>

          {/* Campaign Context */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
            <div className="text-slate-400 font-mono text-[11px] uppercase tracking-wider">Simulation Details:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-white">
              <div><span className="text-slate-400">Campaign:</span> <span className="font-semibold">{campaignName}</span></div>
              <div><span className="text-slate-400">Lure Type:</span> <span className="font-semibold text-cyan-400">{templateTitle}</span></div>
              <div><span className="text-slate-400">Deceptive Sender:</span> <span className="font-mono text-rose-400">{senderDomain}</span></div>
              <div><span className="text-slate-400">Attack Vector:</span> <span className="font-mono text-amber-400">Credential Harvesting</span></div>
            </div>
          </div>

          {/* Indicators of Compromise (Red Flags) */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-xs font-bold text-white uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Red Flags You Encountered in This Email:</span>
            </div>

            <div className="space-y-2">
              {indicators.map((ind, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-800 bg-[#0D1526] flex items-start space-x-2.5 text-xs text-slate-300"
                >
                  <span className="w-5 h-5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center font-mono font-bold text-[10px] flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{ind}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Best Practices Action Guide */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 text-xs">
            <span className="font-bold text-cyan-300 block">What You Should Do Next Time:</span>
            <ul className="text-slate-300 text-[11px] space-y-1.5 list-disc list-inside">
              <li>Click the <strong className="text-cyan-400">"Report Phishing"</strong> button in Outlook or Google Workspace rather than clicking internal links.</li>
              <li>Verify urgent IT or HR requests by navigating directly to the official portal URL rather than clicking email links.</li>
              <li>Check the domain carefully for subtle misspellings (typo-squatting) before entering credentials.</li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-800 p-6 bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>Clicking "Acknowledge" records your completion of this educational briefing.</span>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={onDismiss}
            icon={<CheckCircle2 className="w-4 h-4" />}
          >
            I Acknowledge & Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};
