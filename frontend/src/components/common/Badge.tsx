import React from 'react';

export type BadgeVariant = 
  | 'low' 
  | 'medium' 
  | 'high' 
  | 'critical' 
  | 'active' 
  | 'completed' 
  | 'draft' 
  | 'safe' 
  | 'cyan' 
  | 'purple'
  | 'default';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  dot = false,
  className = '',
}) => {
  const styles: Record<BadgeVariant, { bg: string; dotColor: string }> = {
    low: { bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dotColor: 'bg-emerald-400' },
    safe: { bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dotColor: 'bg-emerald-400' },
    medium: { bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dotColor: 'bg-amber-400' },
    high: { bg: 'bg-orange-500/10 text-orange-400 border-orange-500/20', dotColor: 'bg-orange-400' },
    critical: { bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20', dotColor: 'bg-rose-400' },
    active: { bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', dotColor: 'bg-cyan-400 animate-pulse' },
    completed: { bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20', dotColor: 'bg-blue-400' },
    draft: { bg: 'bg-slate-700/20 text-slate-400 border-slate-700/30', dotColor: 'bg-slate-400' },
    cyan: { bg: 'bg-cyan-950 text-cyan-300 border-cyan-700/40', dotColor: 'bg-cyan-400' },
    purple: { bg: 'bg-purple-950/60 text-purple-300 border-purple-700/40', dotColor: 'bg-purple-400' },
    default: { bg: 'bg-slate-800/80 text-slate-300 border-slate-700/40', dotColor: 'bg-slate-400' },
  };

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  const config = styles[variant] || styles.default;

  return (
    <span
      className={`inline-flex items-center space-x-1.5 font-medium rounded-full border ${config.bg} ${sizeClass} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />}
      <span>{children}</span>
    </span>
  );
};
