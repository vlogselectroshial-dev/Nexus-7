import React from 'react';
import { motion } from 'motion/react';
import { 
  MessageSquare, 
  Settings, 
  LogOut, 
  Plus, 
  Sparkles, 
  Heart, 
  Wind, 
  Brain, 
  Crown,
  Trash2,
  Search,
  X
} from 'lucide-react';
import { Mood, ChatHistory } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  currentMood: Mood;
  setMood: (mood: Mood) => void;
  history: ChatHistory[];
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  isPro: boolean;
  activeChatId?: string;
  onClose?: () => void;
  currentView: 'chat' | 'admin' | 'home';
  onViewChange: (view: 'chat' | 'admin' | 'home') => void;
  role?: string;
}

export default function Sidebar({
  currentMood,
  setMood,
  history,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onToggleArchive,
  onToggleFavorite,
  onOpenSettings,
  onLogout,
  isPro,
  activeChatId,
  onClose,
  currentView,
  onViewChange,
  role
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filter, setFilter] = React.useState<'all' | 'favorites' | 'archived'>('all');

  const moods: { id: Mood; icon: React.ReactNode; label: string; color: string }[] = [
    { id: 'Creative', icon: <Sparkles className="w-4 h-4" />, label: 'Creative', color: 'text-pink-400' },
    { id: 'Friendly', icon: <Heart className="w-4 h-4" />, label: 'Friendly', color: 'text-rose-400' },
    { id: 'Calm', icon: <Wind className="w-4 h-4" />, label: 'Calm', color: 'text-emerald-400' },
    { id: 'Thinking', icon: <Brain className="w-4 h-4" />, label: 'Thinking', color: 'text-indigo-400' },
    { id: 'Pro', icon: <Crown className="w-4 h-4" />, label: 'Pro', color: 'text-amber-400' },
  ];

  const filteredHistory = React.useMemo(() => {
    let filtered = history;
    if (filter === 'favorites') filtered = filtered.filter(h => h.isFavorite);
    else if (filter === 'archived') filtered = filtered.filter(h => h.isArchived);
    else filtered = filtered.filter(h => !h.isArchived);

    if (!searchQuery.trim()) return filtered;
    const query = searchQuery.toLowerCase();
    return filtered.filter(chat => 
      chat.title.toLowerCase().includes(query) || 
      chat.lastMessage.toLowerCase().includes(query)
    );
  }, [history, searchQuery, filter]);

  return (
    <div className="flex flex-col h-full glass border-r border-white/10 w-72 relative">
      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              onNewChat();
              onViewChange('chat');
              if (onClose) onClose();
            }}
            className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm font-sans font-medium">New Session</span>
          </button>
          {onClose && (
            <button 
              onClick={onClose}
              className="lg:hidden p-3 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white transition-colors"
            >
              <Plus className="w-5 h-5 rotate-45" />
            </button>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex flex-col gap-1">
          <button
            onClick={() => {
              onViewChange('chat');
              if (onClose) onClose();
            }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              currentView === 'chat' ? "bg-white/10 text-white" : "text-white/40 hover:text-white hover:bg-white/5"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">Neural Chat</span>
          </button>
          {role === 'admin' && (
            <button
              onClick={() => {
                onViewChange('admin');
                if (onClose) onClose();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
                currentView === 'admin' ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "text-white/40 hover:text-white hover:bg-white/5"
              )}
            >
              <Brain className="w-4 h-4" />
              <span className="text-sm font-medium">Admin Terminal</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-6 scrollbar-hide py-4">
        {/* Moods Section */}
        <section>
          <h3 className="px-4 text-[10px] font-sans font-bold text-white/70 uppercase tracking-[0.2em] mb-3">AI Mood</h3>
          <div className="space-y-1">
            {moods.map((mood) => (
              <button
                key={mood.id}
                onClick={() => setMood(mood.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all group relative overflow-hidden",
                  currentMood === mood.id 
                    ? "bg-white/10 text-white shadow-lg shadow-white/5" 
                    : "text-white/40 hover:text-white hover:bg-white/5"
                )}
              >
                {currentMood === mood.id && (
                  <motion.div 
                    layoutId="mood-active"
                    className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none"
                  />
                )}
                <span className={cn(
                  "transition-colors duration-300",
                  currentMood === mood.id ? mood.color : "text-white/40 group-hover:text-white"
                )}>
                  {mood.icon}
                </span>
                <span className="text-sm font-medium relative z-10">{mood.label}</span>
                {mood.id === 'Pro' && !isPro && (
                  <span className="ml-auto text-[8px] font-bold bg-amber-500/20 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/30 animate-pulse">
                    $2
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* History Section */}
        <section>
          <div className="px-4 mb-3 flex items-center justify-between">
            <h3 className="text-[10px] font-sans font-bold text-white/70 uppercase tracking-[0.2em]">History</h3>
            <div className="relative group/search">
              <Search className="w-3 h-3 text-white/20 group-focus-within/search:text-blue-400 transition-colors" />
            </div>
          </div>
          
          <div className="px-4 mb-4">
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions..."
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-8 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500/50 transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-white/20 hover:text-white transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex gap-1">
              {(['all', 'favorites', 'archived'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "flex-1 py-1 rounded-lg text-[10px] font-sans font-bold uppercase tracking-widest transition-all",
                    filter === f ? "bg-white/20 text-white" : "text-white/50 hover:text-white hover:bg-white/10"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            {filteredHistory.length === 0 ? (
              <p className="px-4 text-xs text-white/20 italic">
                {searchQuery ? "No matches found" : "No recent sessions"}
              </p>
            ) : (
              filteredHistory.map((chat) => (
                <div
                  key={chat.id}
                  className={cn(
                    "group relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer",
                    activeChatId === chat.id 
                      ? "bg-white/5 text-white" 
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{chat.title}</p>
                    <p className="text-[10px] text-white/20 truncate">{chat.lastMessage}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(chat.id);
                    }}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 p-1 transition-all",
                      chat.isFavorite ? "text-amber-400 opacity-100" : "text-white/50 hover:text-amber-400"
                    )}
                  >
                    <Heart className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleArchive(chat.id);
                    }}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 p-1 transition-all",
                      chat.isArchived ? "text-blue-400 opacity-100" : "text-white/50 hover:text-blue-400"
                    )}
                  >
                    <Wind className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="p-4 border-t border-white/5 space-y-1">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400/60 hover:text-rose-400 hover:bg-rose-400/5 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
