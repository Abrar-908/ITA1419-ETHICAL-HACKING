import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar, Navbar, ScreenType } from './components/layout';
import {
  LoginPage,
  AdminDashboard,
  EmployeeDashboard,
  EmployeeManagementPage,
  CampaignManagementPage,
  VishingPretextingPage,
  AwarenessTrainingPage,
  RiskAnalyticsPage,
  ReportsPage,
  SettingsPage,
} from './pages';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, isLoading, role } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('employee-dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Align initial/role screens strictly with authenticated role
  React.useEffect(() => {
    if (!isAuthenticated) return;
    if (role === 'admin' && currentScreen === 'employee-dashboard') {
      setCurrentScreen('admin-dashboard');
    } else if (
      role === 'employee' &&
      ['admin-dashboard', 'employees', 'campaigns', 'analytics', 'reports'].includes(currentScreen)
    ) {
      setCurrentScreen('employee-dashboard');
    }
  }, [isAuthenticated, role]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center text-slate-300 space-y-3">
        <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 animate-pulse">
          <Shield className="w-8 h-8" />
        </div>
        <div className="text-xs font-mono text-slate-400">Verifying session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'admin-dashboard':
        return role === 'admin' ? <AdminDashboard onNavigate={setCurrentScreen} /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'employee-dashboard':
        return <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'employees':
        return role === 'admin' ? <EmployeeManagementPage /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'campaigns':
        return role === 'admin' ? <CampaignManagementPage /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'vishing':
        return <VishingPretextingPage />;
      case 'training':
        return <AwarenessTrainingPage />;
      case 'analytics':
        return role === 'admin' ? <RiskAnalyticsPage /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'reports':
        return role === 'admin' ? <ReportsPage /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return role === 'admin' ? <AdminDashboard onNavigate={setCurrentScreen} /> : <EmployeeDashboard onNavigate={setCurrentScreen} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex font-sans overflow-x-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Page Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          currentScreen={currentScreen}
          onOpenMobile={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {renderScreen()}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-slate-800/80 bg-[#0B1222]/80 py-4 px-6 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>AWARENESS.IO &copy; 2026 • Social Engineering Attack Simulation &amp; Training Platform</span>
            <span className="font-mono text-cyan-500/80">Enterprise Security Awareness Operations</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
