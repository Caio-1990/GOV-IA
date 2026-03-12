import React from 'react';
import { cn } from '@/lib/utils';

interface GovButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const GovButton = ({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md', 
  isLoading, 
  disabled,
  ...props 
}: GovButtonProps) => {
  const variants = {
    // Primário: dourado institucional em destaque
    primary: "bg-[#D4A017] text-[#050B17] hover:bg-[#F1C40F] border border-[#D4A017]/80 shadow-[0_0_25px_rgba(212,160,23,0.25)]",
    // Secundário: contorno verde em fundo escuro
    secondary: "bg-[#050B17] border border-[#2D6A4F] text-[#F8F9FA] hover:bg-[#2D6A4F]/15",
    outline: "bg-transparent border border-[#2D6A4F] text-[#F8F9FA] hover:bg-[#2D6A4F]/10",
    ghost: "bg-transparent text-[#F8F9FA] hover:bg-[#F8F9FA]/5",
    danger: "bg-red-900/20 text-red-400 border border-red-900/50 hover:bg-red-900/40"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-[rgba(212,160,23,0.8)] border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
};