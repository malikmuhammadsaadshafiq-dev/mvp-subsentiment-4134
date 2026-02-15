'use client';

import { cn } from "@/lib/utils";

interface CardProps {
  className?: string;
  children: React.ReactNode;
  interactive?: boolean;
}

export function Card({ className, children, interactive }: CardProps) {
  return (
    <div 
      className={cn(
        "bg-bg-raised border border-border-default rounded-md p-4 transition-colors",
        interactive && "hover:bg-bg-hover hover:border-border-strong cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}