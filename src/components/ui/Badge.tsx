'use client';

import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium border",
      variant === 'default' && "bg-bg-hover text-text-secondary border-border-default",
      variant === 'success' && "bg-success/10 text-success border-success/20",
      variant === 'warning' && "bg-warning/10 text-warning border-warning/20",
      variant === 'error' && "bg-error/10 text-error border-error/20",
      className
    )}>
      {children}
    </span>
  );
}