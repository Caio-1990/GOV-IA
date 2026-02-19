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
    primary: "bg-[#1B4332] text-white hover:bg-[#2D6A4F] border border-[#D4A017]/20 shadow-[0_0_15px_rgba(27,67,50,0.3)]",
    secondary: "bg-[#D4A017] text-[#1C1C1E] hover:bg-[#B88A14] font-bold",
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
        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
};