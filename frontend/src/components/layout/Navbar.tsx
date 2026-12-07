import React, { useState, useEffect } from 'react';
import {
  Menu,
  Bell,
  Radio,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ScreenType } from './Sidebar';
import api, { ActivityFeedItem } from '../../services/api';

interface NavbarProps {
  currentScreen: ScreenType;
  onOpenMobile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentScreen, onOpenMobile }) => {
  const { role, user, logout } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([]);

  useEffect(() => {
    api.getRecentActivities(5)
      .then((items) => setActivities(items || []))
      .catch(() => setActivities([]));
  }, [currentScreen]);

  const screenTitles: Record<ScreenType, { title: string; subtitle: string }> = {
    'admin-dashboard': { title: 'Security Operations & Executive Dashboard', subtitle: 'Live organizational risk posture and simulation telemetry' },
    'employee-dashboard': { title: 'Employee Security Awareness Portal', subtitle: 'Your defense score, simulation inbox, and training progress' },
    'employees': { title: 'Employee Directory & Risk Roster', subtitle: 'Manage personnel, departments, and risk classifications' },
    'campaigns': { title: 'Phishing Campaign Simulation Manager', subtitle: 'Orchestrate internal email simulations and track telemetry' },
    'vishing': { title: 'Pretexting & Vishing Scenario Engine', subtitle: 'Interactive voice simulation scenarios with branching decisions' },
    'training': { title: 'Awareness Training & Countermeasures', subtitle: 'Security assessments, fake login recognition, and email defense' },
    'analytics': { title: 'Risk Intelligence & Department Matrix', subtitle: 'Four-factor risk scoring and departmental vulnerability trends' },
    'reports': { title: 'Executive Simulation Reports & Compliance', subtitle: 'Audit-ready cybersecurity summaries and CSV/PDF export' },
    'settings': { title: 'Platform Governance & Account Security', subtitle: 'Policy enforcement, password management, and system diagnostics' },
  };

  const currentMeta = screenTitles[currentScreen] || { title: 'AWARENESS.IO', subtitle: 'Cybersecurity Defense Platform' };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#0B1222]/90 backdrop-blur px-4 md:px-8">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onOpenMobile}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-sm md:text-base font-bold text-white tracking-tight">{currentMeta.title}</h1>
          <p className="text-[11px] text-slate-400 hidden sm:block">{currentMeta.subtitle}</p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3 md:space-x-4">
        <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/50 text-[11px] font-mono text-cyan-300">
          <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>SIMULATION ENGINE: ONLINE</span>
        </div>

        {/* Authenticated Identity Badge (Strictly derived from JWT) */}
        <div className="flex items-center space-x-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
          {role === 'admin' ? (
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <UserIcon className="w-3.5 h-3.5 text-purple-400" />
          )}
          <span className="hidden sm:inline font-medium text-white truncate max-w-[120px]">{user?.full_name}</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
              role === 'admin'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            }`}
          >
            {user?.role || role}
          </span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition relative"
            aria-label="Toggle activity feed"
          >
            <Bell className="w-4 h-4" />
            {activities.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-[#0D1526] p-4 shadow-2xl z-50 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Recent Activity</span>
                <span className="text-[10px] text-cyan-400 font-mono">{activities.length} Events</span>
              </div>
              <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
                {activities.length === 0 ? (
                  <div className="text-slate-500 text-[11px] py-2 text-center">No recent events recorded.</div>
                ) : (
                  activities.map((act) => (
                    <div key={act.id} className="p-2 rounded bg-slate-900/80 border border-slate-800/80">
                      <div
                        className={`font-semibold text-[11px] ${
                          act.severity === 'high'
                            ? 'text-rose-400'
                            : act.severity === 'low'
                            ? 'text-emerald-400'
                            : 'text-cyan-400'
                        }`}
                      >
                        {act.user} • {act.department}
                      </div>
                      <div className="text-slate-400 text-[10px] mt-0.5">{act.detail}</div>
                    </div>
                  ))
                )}
              </div>
              <button
                onClick={() => setNotificationsOpen(false)}
                className="w-full text-center text-[11px] text-slate-400 hover:text-cyan-300 transition pt-1"
              >
                Close feed
              </button>
            </div>
          )}
        </div>

        {/* Sign Out Button */}
        <button
          onClick={() => logout()}
          className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
