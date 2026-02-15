'use client';

import { MessageSquare, ArrowUp, AlertTriangle, Trash2 } from 'lucide-react';

interface Mention {
  id: string;
  subreddit: string;
  author: string;
  content: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  timestamp: string;
  upvotes: number;
  isAlert: boolean;
}

interface MentionCardProps {
  mention: Mention;
  onDelete: (id: string) => void;
  onToggleAlert: (id: string) => void;
  onClick: () => void;
}

export function MentionCard({ mention, onDelete, onToggleAlert, onClick }: MentionCardProps) {
  const sentimentColor = {
    positive: 'bg-green-500/20 text-green-400 border-green-500/30',
    negative: 'bg-pink-500/20 text-pink-500 border-pink-500/30',
    neutral: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div 
      onClick={onClick}
      className="group bg-gray-900/80 border border-cyan-500/30 rounded-lg p-4 hover:border-cyan-500/60 hover:bg-gray-800/80 transition-all duration-150 cursor-pointer relative overflow-hidden"
    >
      {mention.isAlert && (
        <div className="absolute top-0 right-0 p-1.5">
          <AlertTriangle size={14} className="text-yellow-500 animate-pulse" />
        </div>
      )}
      
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-cyan-500/60" />
          <span className="text-xs font-medium text-cyan-400">r/{mention.subreddit}</span>
          <span className="text-xs text-cyan-50/40">•</span>
          <span className="text-xs text-cyan-50/60">{mention.author}</span>
        </div>
        <span className="text-xs text-cyan-50/40 font-mono">{formatDate(mention.timestamp)}</span>
      </div>
      
      <p className="text-sm text-cyan-50/80 line-clamp-3 mb-3 leading-relaxed">
        {mention.content}
      </p>
      
      <div className="flex items-center justify-between pt-3 border-t border-cyan-500/10">
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-0.5 rounded border ${sentimentColor[mention.sentiment]}`}>
            {mention.sentiment}
          </span>
          <div className="flex items-center gap-1 text-xs text-cyan-50/60">
            <ArrowUp size={12} />
            <span className="font-mono">{mention.upvotes}</span>
          </div>
        </div>
        
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleAlert(mention.id);
            }}
            className="p-1.5 text-cyan-50/40 hover:text-yellow-500 hover:bg-yellow-500/10 rounded transition-colors"
            aria-label="Toggle alert"
          >
            <AlertTriangle size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(mention.id);
            }}
            className="p-1.5 text-cyan-50/40 hover:text-pink-500 hover:bg-pink-500/10 rounded transition-colors"
            aria-label="Delete mention"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}