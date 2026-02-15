'use client';

import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color?: string;
}

export function StatCard({ title, value, icon: Icon, trend, color = 'text-cyan-400' }: StatCardProps) {
  return (
    <div className="bg-gray-900/80 border border-cyan-500/30 rounded-lg p-4 hover:border-cyan-500/50 transition-colors duration-150">
      <div className="flex items-start justify-between mb-2">
        <span className="text-cyan-50/60 text-xs font-medium uppercase tracking-wider">{title}</span>
        <Icon size={16} className={color} />
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold text-cyan-50 font-mono">{value}</span>
        {trend && (
          <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-green-400' : trend.startsWith('-') ? 'text-pink-500' : 'text-cyan-50/60'}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}