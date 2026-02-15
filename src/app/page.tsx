'use client';

import { useState, useEffect } from 'react';
import { MentionCard } from './components/MentionCard';
import { StatCard } from './components/StatCard';
import { Toast } from './components/Toast';
import { askAI } from '@/lib/ai';
import { 
  Search, 
  Plus, 
  RefreshCw, 
  Download, 
  Settings as SettingsIcon, 
  LayoutDashboard, 
  Home as HomeIcon,
  AlertTriangle,
  TrendingUp,
  MessageSquare,
  Bot,
  X,
  Activity,
  Users,
  Zap
} from 'lucide-react';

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

const initialMentions: Mention[] = [
  {
    id: '1',
    subreddit: 'startups',
    author: 'Sarah Chen',
    content: 'Just launched our DTC skincare brand last week and the Reddit response has been incredible. Our minimal routine approach is resonating with the community and early sentiment analysis shows 85% positive engagement.',
    sentiment: 'positive',
    sentimentScore: 0.85,
    timestamp: '2024-03-15T14:30:00Z',
    upvotes: 234,
    isAlert: false
  },
  {
    id: '2',
    subreddit: 'ecommerce',
    author: 'Mike Ross',
    content: 'Customer service nightmare with BrandX. Three days to get a response and they still have not resolved my issue. Avoid at all costs. This is unacceptable for a company claiming premium support.',
    sentiment: 'negative',
    sentimentScore: -0.82,
    timestamp: '2024-03-14T09:15:00Z',
    upvotes: 89,
    isAlert: true
  },
  {
    id: '3',
    subreddit: 'smallbusiness',
    author: 'Emma Wilson',
    content: 'Competitor analysis shows that smaller DTC brands are gaining traction through authentic Reddit engagement. The key is responding to criticism within hours, not days.',
    sentiment: 'neutral',
    sentimentScore: 0.12,
    timestamp: '2024-03-13T16:45:00Z',
    upvotes: 156,
    isAlert: false
  },
  {
    id: '4',
    subreddit: 'marketing',
    author: 'David Kim',
    content: 'Looking for recommendations on sentiment tracking tools for niche subreddits. Currently manually monitoring r/indiehackers and r/SaaS but need something automated as we scale.',
    sentiment: 'neutral',
    sentimentScore: 0.05,
    timestamp: '2024-03-12T11:20:00Z',
    upvotes: 67,
    isAlert: false
  },
  {
    id: '5',
    subreddit: 'SaaS',
    author: 'Lisa Park',
    content: 'Our churn rate spiked after that viral Reddit thread last week. Negative sentiment around our pricing model is spreading. Need to address this immediately before it hits ProductHunt.',
    sentiment: 'negative',
    sentimentScore: -0.65,
    timestamp: '2024-03-11T08:00:00Z',
    upvotes: 312,
    isAlert: true
  },
  {
    id: '6',
    subreddit: 'entrepreneur',
    author: 'James Liu',
    content: 'Niche community feedback is gold. Since monitoring specific subreddits for my fitness app, I have identified three feature requests that became our top revenue drivers.',
    sentiment: 'positive',
    sentimentScore: 0.78,
    timestamp: '2024-03-10T19:30:00Z',
    upvotes: 445,
    isAlert: false
  },
  {
    id: '7',
    subreddit: 'startups',
    author: 'Anna Martinez',
    content: 'Brand reputation management tips for early stage founders? We are seeing mixed sentiment on our beta launch and want to engage authentically without seeming defensive.',
    sentiment: 'neutral',
    sentimentScore: 0.18,
    timestamp: '2024-03-09T13:15:00Z',
    upvotes: 123,
    isAlert: false
  },
  {
    id: '8',
    subreddit: 'ecommerce',
    author: 'Tom Bradley',
    content: 'Negative review avalanche on r/etsy after shipping delays. Sentiment dropped 40% in 24 hours. This is exactly why we need real-time monitoring tools.',
    sentiment: 'negative',
    sentimentScore: -0.71,
    timestamp: '2024-03-08T10:45:00Z',
    upvotes: 234,
    isAlert: true
  },
  {
    id: '9',
    subreddit: 'indiehackers',
    author: 'Rachel Green',
    content: 'Launch day sentiment was amazing thanks to early Reddit community building. Six months of genuine engagement before launch paid off with 92% positive mentions.',
    sentiment: 'positive',
    sentimentScore: 0.92,
    timestamp: '2024-03-07T15:20:00Z',
    upvotes: 567,
    isAlert: false
  },
  {
    id: '10',
    r/ecommerce: 'marketing',
    author: 'Chris Evans',
    content: 'Competitor BrandY is killing it with transparency posts. Their sentiment scores are consistently high because they address failures openly. Lesson for all of us.',
    sentiment: 'positive',
    sentimentScore: 0.74,
    timestamp: '2024-03-06T09:00:00Z',
    upvotes: 289,
    isAlert: false
  },
  {
    id: '11',
    subreddit: 'smallbusiness',
    author: 'Nina Patel',
    content: 'Authentic discussions in niche subs converted better than our $5k ad spend. Sentiment tracking helped us identify which communities actually cared about our values.',
    sentiment: 'positive',
    sentimentScore: 0.81,
    timestamp: '2024-03-05T14:10:00Z',
    upvotes: 378,
    isAlert: false
  },
  {
    id: '12',
    subreddit: 'SaaS',
    author: 'Kevin Hart',
    content: 'Pricing backlash on Reddit is brutal but fair. We adjusted our model within 48 hours of the thread blowing up. Early sentiment detection saved our Q1 revenue.',
    sentiment: 'negative',
    sentimentScore: -0.45,
    timestamp: '2024-03-04T11:30:00Z',
    upvotes: 198,
    isAlert: false
  }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('home');
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [userName, setUserName] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubreddit, setNewSubreddit] = useState('');
  const [formError, setFormError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [selectedMention, setSelectedMention] = useState<Mention | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('subsentiment_mentions');
    const savedUser = localStorage.getItem('subsentiment_user');
    const savedDark = localStorage.getItem('subsentiment_darkmode');
    
    if (saved) {
      setMentions(JSON.parse(saved));
    } else {
      setMentions(initialMentions);
    }
    
    if (savedUser) setUserName(savedUser);
    if (savedDark) setDarkMode(JSON.parse(savedDark));
    
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('subsentiment_mentions', JSON.stringify(mentions));
    }
  }, [mentions, loading]);

  useEffect(() => {
    localStorage.setItem('subsentiment_user', userName);
    localStorage.setItem('subsentiment_darkmode', JSON.stringify(darkMode));
  }, [userName, darkMode]);

  const filteredMentions = mentions
    .filter(m => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subreddit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.author.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      if (sortBy === 'sentiment') return b.sentimentScore - a.sentimentScore;
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      return 0;
    });

  const handleDelete = (id: string) => {
    setMentions(prev => prev.filter(m => m.id !== id));
    setToast({ message: 'Mention archived successfully', type: 'success' });
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setToast({ message: 'Feed refreshed with latest mentions', type: 'success' });
    }, 800);
  };

  const handleAddSubreddit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubreddit.trim()) {
      setFormError('Subreddit name is required');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(newSubreddit)) {
      setFormError('Only letters, numbers, and underscores allowed');
      return;
    }
    const newMention: Mention = {
      id: Date.now().toString(),
      subreddit: newSubreddit,
      author: 'AutoMonitor',
      content: `Started monitoring r/${newSubreddit} for brand mentions and sentiment analysis. Tracking velocity and competitor comparisons.`,
      sentiment: 'neutral',
      sentimentScore: 0,
      timestamp: new Date().toISOString(),
      upvotes: 0,
      isAlert: false
    };
    setMentions(prev => [newMention, ...prev]);
    setShowAddModal(false);
    setNewSubreddit('');
    setFormError('');
    setToast({ message: `Now monitoring r/${newSubreddit}`, type: 'success' });
  };

  const generateDigest = async () => {
    setAiLoading(true);
    try {
      const prompt = `Analyze these Reddit mentions and provide a weekly sentiment summary with actionable insights: ${JSON.stringify(mentions.slice(0, 5))}`;
      const result = await askAI(prompt, 'You are a brand sentiment analyst. Provide concise, actionable insights for DTC brand owners.');
      setAiResult(result);
    } catch (error) {
      setToast({ message: 'AI analysis failed. Please try again.', type: 'error' });
    } finally {
      setAiLoading(false);
    }
  };

  const exportData = () => {
    const data = JSON.stringify(mentions, null, 2);
    navigator.clipboard.writeText(data);
    setToast({ message: 'JSON data copied to clipboard', type: 'success' });
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all mentions?')) {
      setMentions([]);
      setToast({ message: 'All data cleared', type: 'success' });
    }
  };

  const toggleAlertStatus = (id: string) => {
    setMentions(prev => prev.map(m => 
      m.id === id ? { ...m, isAlert: !m.isAlert } : m
    ));
  };

  const stats = {
    total: mentions.length,
    avgSentiment: mentions.reduce((acc, m) => acc + m.sentimentScore, 0) / mentions.length || 0,
    negativeCount: mentions.filter(m => m.sentiment === 'negative').length,
    alertCount: mentions.filter(m => m.isAlert).length,
    positiveCount: mentions.filter(m => m.sentiment === 'positive').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-cyan-400/60 text-sm font-mono animate-pulse">Initializing SubSentiment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-black' : 'bg-gray-50'} transition-colors duration-150`}>
      <nav className="sticky top-0 z-50 bg-gray-900/90 border-b border-cyan-500/50 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-cyan-400" size={20} />
            <span className="text-cyan-400 font-bold text-base tracking-tight">SubSentiment</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-150 flex items-center gap-1.5 ${
                activeTab === 'home' 
                  ? 'bg-cyan-400/10 text-cyan-400' 
                  : 'text-cyan-50/60 hover:text-cyan-50 hover:bg-gray-800'
              }`}
            >
              <HomeIcon size={14} /> Feed
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-150 flex items-center gap-1.5 ${
                activeTab === 'dashboard' 
                  ? 'bg-cyan-400/10 text-cyan-400' 
                  : 'text-cyan-50/60 hover:text-cyan-50 hover:bg-gray-800'
              }`}
            >
              <LayoutDashboard size={14} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-150 flex items-center gap-1.5 ${
                activeTab === 'settings' 
                  ? 'bg-cyan-400/10 text-cyan-400' 
                  : 'text-cyan-50/60 hover:text-cyan-50 hover:bg-gray-800'
              }`}
            >
              <SettingsIcon size={14} /> Settings
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
              <div className="relative flex-1 max-w-md w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/50" size={16} />
                <input
                  type="text"
                  placeholder="Search mentions, subreddits, authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-9 pr-4 bg-gray-900/50 border border-cyan-500/30 rounded-md text-cyan-50 text-sm placeholder:text-cyan-500/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-8 px-3 bg-gray-900/50 border border-cyan-500/30 rounded-md text-cyan-50 text-sm focus:border-cyan-400 focus:outline-none cursor-pointer"
                >
                  <option value="date">Sort by Date</option>
                  <option value="sentiment">Sort by Sentiment</option>
                  <option value="upvotes">Sort by Upvotes</option>
                </select>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="h-8 px-4 bg-gradient-to-r from-cyan-400 to-pink-500 text-black font-bold text-sm rounded-md hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus size={16} /> Add Subreddit
                </button>
                <button
                  onClick={handleRefresh}
                  className="h-8 w-8 flex items-center justify-center bg-gray-900/50 border border-cyan-500/30 rounded-md text-cyan-400 hover:bg-gray-800 transition-colors"
                  aria-label="Refresh feed"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            {aiResult && (
              <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-4 relative animate-slide-up">
                <button 
                  onClick={() => setAiResult('')} 
                  className="absolute top-2 right-2 text-cyan-500/50 hover:text-cyan-400 transition-colors"
                  aria-label="Close analysis"
                >
                  <X size={16} />
                </button>
                <h3 className="text-cyan-400 font-bold mb-2 flex items-center gap-2 text-sm">
                  <Bot size={16} /> AI Weekly Digest
                </h3>
                <p className="text-cyan-50/80 text-sm whitespace-pre-wrap leading-relaxed">{aiResult}</p>
              </div>
            )}

            {filteredMentions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center border border-cyan-500/20 rounded-lg bg-gray-900/30">
                <MessageSquare className="text-cyan-500/30 mb-4" size={48} />
                <h3 className="text-cyan-50 font-bold text-lg mb-2">No mentions found</h3>
                <p className="text-cyan-50/60 text-sm mb-4 max-w-md">Start monitoring a subreddit to track brand sentiment and receive velocity alerts</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="h-8 px-4 bg-gradient-to-r from-cyan-400 to-pink-500 text-black font-bold text-sm rounded-md hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95 transition-all"
                >
                  Add your first subreddit
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMentions.map((mention) => (
                  <MentionCard
                    key={mention.id}
                    mention={mention}
                    onDelete={handleDelete}
                    onToggleAlert={toggleAlertStatus}
                    onClick={() => setSelectedMention(mention)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Mentions" value={stats.total} icon={MessageSquare} trend="+12%" />
              <StatCard title="Avg Sentiment" value={`${(stats.avgSentiment * 100).toFixed(0)}%`} icon={TrendingUp} trend="+5%" />
              <StatCard title="Negative Alerts" value={stats.negativeCount} icon={AlertTriangle} color="text-pink-500" trend="-2%" />
              <StatCard title="Velocity Alerts" value={stats.alertCount} icon={Zap} color="text-yellow-500" trend="+1" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-5">
                <h3 className="text-cyan-400 font-bold text-sm mb-4 flex items-center gap-2">
                  <Users size={16} /> Competitor Comparison
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-cyan-50/60">Your Brand</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full w-[72%] bg-cyan-400 rounded-full" />
                      </div>
                      <span className="text-cyan-50 font-mono w-8 text-right">72%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-cyan-50/60">Competitor A</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full w-[65%] bg-pink-500 rounded-full" />
                      </div>
                      <span className="text-cyan-50 font-mono w-8 text-right">65%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-cyan-50/60">Competitor B</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full w-[58%] bg-gray-500 rounded-full" />
                      </div>
                      <span className="text-cyan-50 font-mono w-8 text-right">58%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-cyan-400 font-bold text-sm flex items-center gap-2">
                    <Bot size={16} /> AI Analysis
                  </h3>
                  <button
                    onClick={generateDigest}
                    disabled={aiLoading}
                    className="h-7 px-3 bg-cyan-400/10 border border-cyan-400/50 rounded-md text-cyan-400 text-xs font-medium hover:bg-cyan-400/20 disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    {aiLoading ? <RefreshCw className="animate-spin" size={12} /> : <Zap size={12} />}
                    {aiLoading ? 'Analyzing...' : 'Generate'}
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-cyan-50/60">Positive Mentions</span>
                    <span className="text-cyan-50 font-mono">{stats.positiveCount}</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-400 to-pink-500" style={{width: `${(stats.positiveCount / stats.total) * 100}%`}} />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-cyan-50/60">Sentiment Trend</span>
                    <span className="text-green-400 font-mono">+12%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-5">
              <h3 className="text-cyan-400 font-bold text-sm mb-4">Recent Activity</h3>
              <div className="space-y-2">
                {mentions.slice(0, 5).map((mention, idx) => (
                  <div key={mention.id} className="flex items-center justify-between py-2 border-b border-cyan-500/10 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-cyan-500/40 font-mono">{idx + 1}</span>
                      <span className="text-sm text-cyan-50/80 truncate max-w-xs">r/{mention.subreddit}</span>
                    </div>
                    <span className={`text-xs font-medium ${
                      mention.sentiment === 'positive' ? 'text-green-400' : 
                      mention.sentiment === 'negative' ? 'text-pink-500' : 'text-gray-400'
                    }`}>
                      {mention.sentimentScore > 0 ? '+' : ''}{mention.sentimentScore.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
            <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-5 space-y-4">
              <h3 className="text-cyan-400 font-bold text-sm mb-2">Profile Settings</h3>
              
              <div>
                <label className="block text-cyan-50/80 text-xs font-medium mb-1.5 uppercase tracking-wider">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g., Alex Chen"
                  className="w-full h-8 px-3 bg-gray-900/50 border border-cyan-500/30 rounded-md text-cyan-50 text-sm placeholder:text-cyan-500/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                />
              </div>

              <div className="flex items-center justify-between py-3 border-t border-cyan-500/10">
                <div>
                  <label className="text-cyan-50/80 text-sm font-medium block">Dark Mode</label>
                  <p className="text-cyan-50/40 text-xs">Toggle between dark and light themes</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-cyan-400' : 'bg-gray-600'}`}
                  aria-label="Toggle dark mode"
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-black rounded-full transition-transform duration-150 ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-cyan-500/10">
                <div>
                  <label className="text-cyan-50/80 text-sm font-medium block">Data Management</label>
                  <p className="text-cyan-50/40 text-xs">Export or clear your monitoring data</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={exportData}
                    className="h-8 px-3 border border-cyan-500/50 rounded-md text-cyan-400 text-sm font-medium hover:bg-cyan-400/10 transition-colors flex items-center gap-2"
                  >
                    <Download size={14} /> Export
                  </button>
                  <button
                    onClick={clearAllData}
                    className="h-8 px-3 border border-pink-500/50 rounded-md text-pink-500 text-sm font-medium hover:bg-pink-500/10 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/80 border border-cyan-500/50 rounded-lg p-5">
              <h3 className="text-cyan-400 font-bold text-sm mb-4">About SubSentiment</h3>
              <p className="text-cyan-50/60 text-sm leading-relaxed mb-4">
                Micro-SaaS monitoring Reddit brand sentiment in specific subreddits with trend alerts. 
                Designed for DTC brand owners, community managers, and indie hackers monitoring product feedback.
              </p>
              <div className="flex gap-4 text-xs text-cyan-50/40">
                <span>Version 1.0.0</span>
                <span>•</span>
                <span>AI Powered by Kimi K2.5</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-gray-900 border border-cyan-500/50 rounded-lg p-5 w-full max-w-md shadow-[0_0_40px_rgba(6,182,212,0.2)]">
            <h3 className="text-cyan-400 font-bold text-base mb-1">Monitor New Subreddit</h3>
            <p className="text-cyan-50/60 text-xs mb-4">Add a subreddit to track mentions and sentiment</p>
            <form onSubmit={handleAddSubreddit} className="space-y-3">
              <div>
                <label className="block text-cyan-50/80 text-xs font-medium mb-1.5 uppercase tracking-wider">Subreddit Name</label>
                <input
                  type="text"
                  value={newSubreddit}
                  onChange={(e) => {
                    setNewSubreddit(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g., startups"
                  className={`w-full h-8 px-3 bg-gray-900/50 border rounded-md text-cyan-50 text-sm placeholder:text-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all ${formError ? 'border-pink-500' : 'border-cyan-500/30 focus:border-cyan-400'}`}
                />
                {formError && <p className="text-pink-500 text-xs mt-1.5">{formError}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setFormError(''); setNewSubreddit(''); }}
                  className="flex-1 h-8 border border-cyan-500/30 rounded-md text-cyan-50 text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-8 bg-gradient-to-r from-cyan-400 to-pink-500 text-black font-bold text-sm rounded-md hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95 transition-all"
                >
                  Start Monitoring
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedMention && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-gray-900 border border-cyan-500/50 rounded-lg p-5 w-full max-w-lg shadow-[0_0_40px_rgba(6,182,212,0.2)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-cyan-400 font-bold text-base">Mention Details</h3>
                <p className="text-cyan-50/60 text-xs">r/{selectedMention.subreddit} • {selectedMention.author}</p>
              </div>
              <button 
                onClick={() => setSelectedMention(null)}
                className="text-cyan-500/50 hover:text-cyan-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="bg-gray-950/50 rounded-md p-4 mb-4 border border-cyan-500/20">
              <p className="text-cyan-50/90 text-sm leading-relaxed">{selectedMention.content}</p>
            </div>
            <div className="flex justify-between items-center text-xs text-cyan-50/60 mb-4">
              <span>Sentiment Score: <span className="text-cyan-400 font-mono">{selectedMention.sentimentScore}</span></span>
              <span>Upvotes: <span className="text-cyan-400 font-mono">{selectedMention.upvotes}</span></span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  toggleAlertStatus(selectedMention.id);
                  setSelectedMention(null);
                }}
                className="flex-1 h-8 border border-cyan-500/30 rounded-md text-cyan-50 text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                {selectedMention.isAlert ? 'Remove Alert' : 'Mark as Alert'}
              </button>
              <button
                onClick={() => {
                  handleDelete(selectedMention.id);
                  setSelectedMention(null);
                }}
                className="flex-1 h-8 bg-pink-500/10 border border-pink-500/50 rounded-md text-pink-500 text-sm font-medium hover:bg-pink-500/20 transition-colors"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}