import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Brain, 
  LayoutDashboard, 
  Zap, 
  Shield, 
  Sparkles, 
  Activity,
  ChevronRight,
  Maximize2,
  Minimize2,
  Bell,
  Settings as SettingsIcon,
  Clock,
  Calendar,
  LogOut,
  Crown,
  ShieldCheck
} from "lucide-react";
import AmbientGlow from "./components/AmbientGlow";
import NexusChat from "./components/NexusChat";
import Sidebar from "./components/Sidebar";
import Settings from "./components/Settings";
import SubscriptionModal from "./components/SubscriptionModal";
import AdminDashboard from "./components/AdminDashboard";
import { NexusState, Message, BiometricData, Mood, Theme, ChatHistory, UserSettings } from "./types";
import { generateNexusResponse, generateNexusImage, generateNexusResponseStream } from "./lib/gemini";
import { db, auth } from "./firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import Login from "./components/Login";
import { cn } from "./lib/utils";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<NexusState>('Ambient');
  const [mood, setMood] = useState<Mood>('Friendly');
  const [userSettings, setUserSettings] = useState<UserSettings>({
    userName: "User",
    theme: 'Cyber',
    notifications: true,
    isPro: false
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setUserSettings(prev => ({
          ...prev,
          userName: u.displayName?.split(' ')[0] || "User"
        }));
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Nexus-7 Logout Error:", error);
    }
  };
  
  const [activeChatId, setActiveChatId] = useState<string>("default");
  const [selectedCore, setSelectedCore] = useState<'Dudo' | 'Gemini' | 'Claude'>('Gemini');
  const [history, setHistory] = useState<ChatHistory[]>([
    {
      id: "default",
      title: "Initial Session",
      lastMessage: "Nexus-7 Online.",
      timestamp: Date.now(),
      messages: [
        {
          id: "1",
          role: 'nexus',
          content: "Nexus-7 Online. Cognitive Architect active. How may I assist your flow today?",
          timestamp: Date.now(),
          core: 'Gemini'
        }
      ]
    }
  ]);

  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFullScreenChat, setIsFullScreenChat] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'admin' | 'home'>('chat');

  // Sync user settings with Firestore
  useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        // Strict check for admin role - only vlogselectroshial@gmail.com can be admin
        const actualRole = user.email === 'vlogselectroshial@gmail.com' ? (data.role || 'admin') : (data.role === 'admin' ? 'pro' : data.role || 'user');
        
        setUserSettings(prev => ({
          ...prev,
          isPro: data.isPro || false,
          role: actualRole
        }));

        // If not admin but on admin page, redirect to chat
        if (actualRole !== 'admin' && currentView === 'admin') {
          setCurrentView('chat');
        }
      } else {
        // Initialize user doc if it doesn't exist
        const initialRole = user.email === 'vlogselectroshial@gmail.com' ? 'admin' : 'user';
        setDoc(userRef, {
          isPro: false,
          role: initialRole,
          userName: user.displayName?.split(' ')[0] || "User"
        });
      }
    });

    return () => unsubscribe();
  }, [user, currentView]);

  const activeChat = useMemo(() => 
    history.find(h => h.id === activeChatId) || history[0],
    [history, activeChatId]
  );

  const handleGenerateImage = useCallback(async (prompt: string) => {
    setIsTyping(true);
    setState('Task');
    try {
      const imageUrl = await generateNexusImage(prompt);
      if (imageUrl) {
        const nexusMsg: Message = {
          id: Math.random().toString(36).substring(7),
          role: 'nexus',
          content: `<p>Nexus-7 Visual Synthesis complete. Visualization generated for: <strong>${prompt}</strong></p><img src="${imageUrl}" alt="${prompt}" referrerPolicy="no-referrer" />`,
          timestamp: Date.now(),
          core: 'Gemini'
        };
        setHistory(prev => prev.map(h => {
          if (h.id === activeChatId) {
            return {
              ...h,
              messages: [...h.messages, nexusMsg],
              lastMessage: "Image generated.",
              timestamp: Date.now()
            };
          }
          return h;
        }));
      }
    } catch (error) {
      console.error("Nexus-7 Image Error:", error);
    } finally {
      setIsTyping(false);
      setState('Ambient');
    }
  }, [activeChatId]);

  const handleAttachImage = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const userMsg: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'user',
        content: `<p>Attached Image:</p><img src="${base64}" alt="attachment" referrerPolicy="no-referrer" />`,
        timestamp: Date.now()
      };
      setHistory(prev => prev.map(h => {
        if (h.id === activeChatId) {
          return {
            ...h,
            messages: [...h.messages, userMsg],
            lastMessage: "Image attached.",
            timestamp: Date.now()
          };
        }
        return h;
      }));
    };
    reader.readAsDataURL(file);
  }, [activeChatId]);

  const handleSendMessage = useCallback(async (content: string) => {
    const userMsg: Message = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    setHistory(prev => prev.map(h => {
      if (h.id === activeChatId) {
        const isInitialTitle = h.title === "Initial Session" || h.title === "New Session";
        const newTitle = isInitialTitle ? content.replace(/<(.|\n)*?>/g, '').substring(0, 30) + (content.length > 30 ? "..." : "") : h.title;
        return {
          ...h,
          title: newTitle,
          messages: [...h.messages, userMsg],
          lastMessage: content.replace(/<(.|\n)*?>/g, ''),
          timestamp: Date.now()
        };
      }
      return h;
    }));

    setIsTyping(true);
    setState('Task');

    try {
      const chatHistory = activeChat.messages.map(m => ({
        role: m.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: m.content }]
      }));
      
      const core = selectedCore;

      const nexusMsgId = Math.random().toString(36).substring(7);
      const nexusMsg: Message = {
        id: nexusMsgId,
        role: 'nexus',
        content: "",
        timestamp: Date.now(),
        core
      };

      setHistory(prev => prev.map(h => {
        if (h.id === activeChatId) {
          return {
            ...h,
            messages: [...h.messages, nexusMsg],
            lastMessage: "Nexus-7 is thinking...",
            timestamp: Date.now()
          };
        }
        return h;
      }));

      const stream = generateNexusResponseStream(content, userSettings.userName, mood, chatHistory);
      let fullResponse = "";
      let lastUpdateTime = 0;
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        const now = Date.now();
        if (now - lastUpdateTime > 50) {
          setHistory(prev => prev.map(h => {
            if (h.id === activeChatId) {
              return {
                ...h,
                messages: h.messages.map(m => m.id === nexusMsgId ? { ...m, content: fullResponse } : m),
                lastMessage: fullResponse,
                timestamp: Date.now()
              };
            }
            return h;
          }));
          lastUpdateTime = now;
        }
      }
      // Final update
      setHistory(prev => prev.map(h => {
        if (h.id === activeChatId) {
          return {
            ...h,
            messages: h.messages.map(m => m.id === nexusMsgId ? { ...m, content: fullResponse } : m),
            lastMessage: fullResponse,
            timestamp: Date.now()
          };
        }
        return h;
      }));
    } catch (error) {
      console.error("Nexus-7 Error:", error);
    } finally {
      setIsTyping(false);
      setState('Ambient');
    }
  }, [activeChatId, activeChat.messages, userSettings.userName, mood]);

  const handleNewChat = () => {
    const newId = Math.random().toString(36).substring(7);
    const newChat: ChatHistory = {
      id: newId,
      title: "New Session",
      lastMessage: "Awaiting command...",
      timestamp: Date.now(),
      messages: [
        {
          id: "1",
          role: 'nexus',
          content: `Greetings, ${userSettings.userName}. New session initialized.`,
          timestamp: Date.now(),
          core: 'Gemini'
        }
      ]
    };
    setHistory(prev => [newChat, ...prev]);
    setActiveChatId(newId);
  };

  const handleDeleteChat = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
    if (activeChatId === id) {
      setActiveChatId(history[0]?.id || "");
    }
  };

  const handleToggleArchive = (id: string) => {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, isArchived: !h.isArchived } : h));
  };

  const handleToggleFavorite = (id: string) => {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, isFavorite: !h.isFavorite } : h));
  };

  const handleMoodChange = (newMood: Mood) => {
    if (newMood === 'Pro' && !userSettings.isPro) {
      setIsSubModalOpen(true);
    } else {
      setMood(newMood);
    }
  };

  const handleRetry = (id: string) => {
    const msgIndex = activeChat.messages.findIndex(m => m.id === id);
    if (msgIndex > 0) {
      const prevUserMsg = activeChat.messages[msgIndex - 1];
      if (prevUserMsg.role === 'user') {
        handleSendMessage(prevUserMsg.content);
      }
    }
  };

  const handleLike = (id: string) => {
    setHistory(prev => prev.map(h => {
      if (h.id === activeChatId) {
        return {
          ...h,
          messages: h.messages.map(m => m.id === id ? { ...m, liked: !m.liked, unliked: false } : m)
        };
      }
      return h;
    }));
  };

  const handleUnlike = (id: string) => {
    setHistory(prev => prev.map(h => {
      if (h.id === activeChatId) {
        return {
          ...h,
          messages: h.messages.map(m => m.id === id ? { ...m, unliked: !m.unliked, liked: false } : m)
        };
      }
      return h;
    }));
  };

  const getThemeColors = () => {
    switch (userSettings.theme) {
      case 'Cyber': return 'from-blue-600 to-indigo-600';
      case 'Minimal': return 'from-zinc-700 to-zinc-900';
      case 'Vibrant': return 'from-purple-600 to-pink-600';
      default: return 'from-blue-600 to-indigo-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-500"
        />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className={cn(
      "min-h-screen bg-black text-white font-sans selection:bg-blue-500/30 overflow-hidden",
      userSettings.theme === 'Vibrant' ? 'selection:bg-pink-500/30' : ''
    )}>
      <AmbientGlow state={state} mood={0.5} />
      
      {/* Top Navigation */}
      <AnimatePresence>
        {!isFullScreenChat && (
          <motion.header 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md border-b border-white/5"
          >
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/60"
              >
                <LayoutDashboard className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className={cn("w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center shadow-lg", getThemeColors())}>
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-display font-bold tracking-tighter uppercase">Nexus-7</span>
              </div>

              <nav className="hidden md:flex items-center gap-1 ml-8 p-1 bg-white/5 rounded-xl border border-white/10">
                <button
                  onClick={() => setCurrentView('chat')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase tracking-widest transition-all",
                    currentView === 'chat' ? "bg-white text-black" : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                >
                  Neural Chat
                </button>
                {userSettings.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView('admin')}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase tracking-widest transition-all",
                      currentView === 'admin' ? "bg-blue-600 text-white" : "text-white/40 hover:text-white hover:bg-white/5"
                    )}
                  >
                    Admin Terminal
                  </button>
                )}
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsFullScreenChat(!isFullScreenChat)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/60"
                title={isFullScreenChat ? "Minimize Chat" : "Fullscreen Chat"}
              >
                {isFullScreenChat ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              </button>
              {userSettings.isPro && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-display font-bold uppercase tracking-wider">
                  <Crown className="w-3 h-3" />
                  Pro Active
                </div>
              )}
              {userSettings.role === 'admin' && (
                <button 
                  onClick={() => setCurrentView('admin')}
                  className={cn(
                    "p-2 hover:bg-white/5 rounded-lg transition-colors",
                    currentView === 'admin' ? "text-blue-400 bg-blue-400/10" : "text-white/60"
                  )}
                  title="Admin Dashboard"
                >
                  <ShieldCheck className="w-5 h-5" />
                </button>
              )}
              <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/60 relative">
                <Bell className="w-5 h-5" />
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 border-2 border-black" />
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Main Content Layout */}
      <main className={cn(
        "h-screen flex relative z-10 overflow-hidden transition-all duration-500",
        !isFullScreenChat ? "pt-16" : "pt-0"
      )}>
        <AnimatePresence mode="wait">
          {isSidebarOpen && !isFullScreenChat && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.1}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) {
                  setIsSidebarOpen(false);
                }
              }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="fixed inset-y-0 left-0 z-40 lg:relative lg:z-0"
            >
              <Sidebar 
                currentMood={mood}
                setMood={handleMoodChange}
                history={history}
                onNewChat={handleNewChat}
                onSelectChat={setActiveChatId}
                onDeleteChat={handleDeleteChat}
                onToggleArchive={handleToggleArchive}
                onToggleFavorite={handleToggleFavorite}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onLogout={handleLogout}
                isPro={userSettings.isPro}
                activeChatId={activeChatId}
                onClose={() => setIsSidebarOpen(false)}
                currentView={currentView}
                onViewChange={setCurrentView}
                role={userSettings.role}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && !isFullScreenChat && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* Center Stage */}
        <div className={cn(
          "flex-1 flex flex-col gap-6 overflow-hidden transition-all duration-500",
          !isFullScreenChat ? "p-6" : "p-0"
        )}>
          <div className="flex-1 flex flex-col min-h-0">
            {currentView === 'chat' ? (
              <NexusChat 
                messages={activeChat.messages} 
                onSendMessage={handleSendMessage} 
                onRetry={handleRetry}
                onLike={handleLike}
                onUnlike={handleUnlike}
                onGenerateImage={handleGenerateImage}
                onAttachImage={handleAttachImage}
                isTyping={isTyping}
                state={state}
                isFullScreen={isFullScreenChat}
                toggleFullScreen={() => setIsFullScreenChat(!isFullScreenChat)}
                selectedCore={selectedCore}
                onSelectCore={setSelectedCore}
              />
            ) : currentView === 'admin' && userSettings.role === 'admin' ? (
              <AdminDashboard onClose={() => setCurrentView('chat')} isFullPage />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Brain className="w-16 h-16 text-blue-500 mx-auto animate-pulse" />
                  <h2 className="text-2xl font-display font-bold uppercase tracking-widest">Select a Module</h2>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {isSettingsOpen && (
          <Settings 
            settings={userSettings} 
            onUpdate={setUserSettings} 
            onClose={() => setIsSettingsOpen(false)} 
          />
        )}
        {isSubModalOpen && (
          <SubscriptionModal 
            onConfirm={() => {
              setIsSubModalOpen(false);
            }}
            onClose={() => setIsSubModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
