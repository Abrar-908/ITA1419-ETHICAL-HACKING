import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  action,
  icon,
  glow = false,
}) => {
  return (
    <div
      className={`rounded-xl border border-slate-800/80 bg-[#0D1526]/90 backdrop-blur transition-all duration-200 ${
        glow ? 'shadow-cyber-cyan border-cyan-500/30' : 'hover:border-slate-700/80 shadow-cyber-card'
      } ${className}`}
    >
      {(title || action || icon) && (
        <div className="flex items-center justify-between border-b border-slate-800/70 px-5 py-4">
          <div className="flex items-center space-x-3">
            {icon && <div className="text-cyan-400 flex-shrink-0">{icon}</div>}
            <div>
              {title && <h3 className="font-semibold text-white text-sm md:text-base tracking-tight">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="flex items-center space-x-2">{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
};
