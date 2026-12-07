import React from 'react';
import {
  Shield,
  LayoutDashboard,
  UserCheck,
  Users,
  Send,
  PhoneCall,
  GraduationCap,
  BarChart3,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  AlertOctagon,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export type ScreenType =
  | 'admin-dashboard'
  | 'employee-dashboard'
  | 'employees'
  | 'campaigns'
  | 'vishing'
  | 'training'
  | 'analytics'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { role, user, logout } = useAuth();

  const navItems = [
    {
      id: 'admin-dashboard' as ScreenType,
      label: 'Admin Dashboard',
      icon: LayoutDashboard,
      roles: ['admin'],
      category: 'Overview',
    },
    {
      id: 'employee-dashboard' as ScreenType,
      label: 'Employee Portal',
      icon: UserCheck,
      roles: ['admin', 'employee'],
      category: 'Overview',
    },
    {
      id: 'employees' as ScreenType,
      label: 'Employee Directory',
      icon: Users,
      roles: ['admin'],
      category: 'Management',
    },
    {
      id: 'campaigns' as ScreenType,
      label: 'Phishing Campaigns',
      icon: Send,
      roles: ['admin'],
      category: 'Simulations',
    },
    {
      id: 'vishing' as ScreenType,
      label: 'Vishing & Pretexting',
      icon: PhoneCall,
      roles: ['admin', 'employee'],
      category: 'Simulations',
    },
    {
      id: 'training' as ScreenType,
      label: 'Awareness Training',
      icon: GraduationCap,
      roles: ['admin', 'employee'],
      category: 'Training',
    },
    {
      id: 'analytics' as ScreenType,
      label: 'Risk Analytics',
      icon: BarChart3,
      roles: ['admin'],
      category: 'Analytics',
    },
    {
      id: 'reports' as ScreenType,
      label: 'Executive Reports',
      icon: FileText,
      roles: ['admin'],
      category: 'Analytics',
    },
    {
      id: 'settings' as ScreenType,
      label: 'Platform Settings',
      icon: Settings,
      roles: ['admin', 'employee'],
      category: 'System',
    },
  ];

  const visibleNavItems = navItems.filter((item) => item.roles.includes(role));

  const handleSelect = (screen: ScreenType) => {
    onNavigate(screen);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-slate-800/80 bg-[#070B14] transition-all duration-300 lg:static ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 text-cyan-400">
              <Shield className="h-6 w-6" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white">
                    AWARENESS<span className="text-cyan-400">.IO</span>
                  </span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400/80 tracking-wide uppercase">
                  Cyber Defense SaaS
                </span>
              </div>
            )}
          </div>

          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs md:text-sm font-medium transition group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-300 border border-cyan-500/30 shadow-cyber-cyan'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-400 rounded-r" />
                )}
              </button>
            );
          })}
        </div>

        {/* Security Alert Badge */}
        {!collapsed && (
          <div className="mx-3 mb-3 p-3 rounded-lg border border-cyan-900/50 bg-[#0B1222] space-y-2">
            <div className="flex items-center space-x-2 text-[11px] font-semibold text-cyan-300">
              <AlertOctagon className="w-4 h-4 text-cyan-400" />
              <span>Controlled Environment</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Zero credential collection. All telemetry logged for cybersecurity training.
            </p>
          </div>
        )}

        {/* User Footer Profile */}
        <div className="border-t border-slate-800/80 p-3 bg-[#0B1222]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                <User className="h-4 w-4" />
              </div>
              {!collapsed && (
                <div className="min-w-0 truncate">
                  <div className="text-xs font-semibold text-white truncate">{user?.full_name}</div>
                  <div className="text-[10px] text-cyan-400 font-mono capitalize">{role} Mode</div>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                onClick={logout}
                title="Sign Out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
