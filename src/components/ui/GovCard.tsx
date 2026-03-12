import React from 'react';
import { cn } from '@/lib/utils';

interface GovCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  isLoading?: boolean;
}

export const GovCard = ({ children, className, title, subtitle, icon, isLoading }: GovCardProps) => {
  return (
    <div className={cn(
      "bg-[#1C1C1E] border border-[#2D6A4F]/30 rounded-2xl overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.45)]",
      className
    )}>
      {(title || icon) && (
        <div className="px-6 py-4 border-b border-[#2D6A4F]/20 flex items-center justify-between">
          <div>
            {title && <h3 className="text-[#F8F9FA] font-semibold text-lg font-sora">{title}</h3>}
            {subtitle && <p className="text-[#F8F9FA]/60 text-xs mt-0.5">{subtitle}</p>}
          </div>
          {icon && <div className="text-[#D4A017]">{icon}</div>}
        </div>
      )}
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 rounded-full bg-[#0F1625]" />
            <div className="h-4 rounded-full bg-[#0F1625]" />
            <div className="h-4 rounded-full bg-[#0F1625] w-2/3" />
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};