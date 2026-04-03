import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Cpu, 
  Shield, 
  Sparkles, 
  User, 
  Maximize2, 
  Minimize2, 
  Copy, 
  ThumbsUp, 
  ThumbsDown, 
  RotateCcw, 
  Check,
  Image as ImageIcon,
  Type,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Palette,
  Paperclip,
  Zap,
  Link as LinkIcon,
  List,
  ListOrdered,
  Mic,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Message, NexusState } from "../types";
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NexusChatProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onRetry: (id: string) => void;
  onLike: (id: string) => void;
  onUnlike: (id: string) => void;
  onGenerateImage?: (prompt: string) => void;
  onAttachImage?: (file: File) => void;
  isTyping: boolean;
  state: NexusState;
  isFullScreen: boolean;
  toggleFullScreen: () => void;
  selectedCore: 'Dudo' | 'Gemini' | 'Claude';
  onSelectCore: (core: 'Dudo' | 'Gemini' | 'Claude') => void;
}

export default function NexusChat({ 
  messages, 
  onSendMessage, 
  onRetry,
  onLike,
  onUnlike,
  onGenerateImage,
  onAttachImage,
  isTyping, 
  state, 
  isFullScreen, 
  toggleFullScreen,
  selectedCore,
  onSelectCore
}: NexusChatProps) {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const quillRef = useRef<ReactQuill>(null);
  const sendSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    sendSoundRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3");
  }, []);

  const playSendSound = () => {
    if (sendSoundRef.current) {
      sendSoundRef.current.currentTime = 0;
      sendSoundRef.current.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const plainText = input.replace(/<(.|\n)*?>/g, '').trim();
    
    // Check for slash command
    if (plainText.startsWith('/generate image ')) {
      const prompt = plainText.replace('/generate image ', '').trim();
      if (prompt && onGenerateImage) {
        onGenerateImage(prompt);
        setInput("");
        return;
      }
    }

    if (plainText || input.includes('<img')) {
      playSendSound();
      onSendMessage(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAttachImage) {
      onAttachImage(file);
    }
  };

  const handleGenerateImageClick = () => {
    const prompt = input.replace(/<(.|\n)*?>/g, '').trim();
    if (prompt && onGenerateImage) {
      onGenerateImage(prompt);
      setInput("");
    }
  };

  const getCoreIcon = (core?: string) => {
    if (core === 'Dudo') return <Sparkles className="w-3 h-3 text-pink-400" />;
    if (core === 'Gemini') return <Cpu className="w-3 h-3 text-blue-400" />;
    if (core === 'Claude') return <Shield className="w-3 h-3 text-indigo-400" />;
    return <Cpu className="w-3 h-3 text-blue-400" />;
  };

  const modules = useMemo(() => ({
    toolbar: {
      container: "#toolbar",
      handlers: {
        link: function(value: any) {
          if (value) {
            const quill = (this as any).quill;
            const range = quill.getSelection();
            if (range && range.length > 0) {
              const url = window.prompt('Enter Hyperlink URL:');
              if (url) quill.format('link', url);
            } else {
              const text = window.prompt('Enter Display Text:');
              const url = window.prompt('Enter Hyperlink URL:');
              if (text && url) {
                const index = range ? range.index : quill.getLength();
                quill.insertText(index, text, 'link', url);
                quill.setSelection(index + text.length);
              }
            }
          } else {
            (this as any).quill.format('link', false);
          }
        }
      }
    }
  }), []);

  const formats = [
    'bold', 'italic', 'underline', 'strike', 'color', 'background', 'link', 'image', 'list'
  ];

  return (
    <div className={cn(
      "flex flex-col h-full glass border border-white/10 shadow-2xl overflow-hidden transition-all duration-500",
      isFullScreen ? "fixed inset-0 z-[100] rounded-none" : "relative rounded-2xl"
    )}>
      {/* Background Depth Layers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40 backdrop-blur-md relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center border border-white/20 shadow-lg shadow-blue-500/20">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-black shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-display font-bold text-white tracking-tight uppercase">Nexus-7 Online</h2>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[10px] font-mono text-blue-400/60 uppercase tracking-widest font-bold">Cognitive Architect Active</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleFullScreen}
            className="p-2 hover:bg-white/10 rounded-lg transition-all text-white/60 hover:text-white border border-transparent hover:border-white/10"
          >
            {isFullScreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8 scrollbar-hide relative z-10"
        style={{ scrollBehavior: 'smooth' }}
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageItem 
              key={msg.id} 
              msg={msg} 
              copiedId={copiedId} 
              handleCopy={handleCopy} 
              onLike={onLike} 
              onUnlike={onUnlike} 
              onRetry={onRetry} 
              getCoreIcon={getCoreIcon}
            />
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="flex gap-4 items-center">
              <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <Cpu className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex gap-1.5 px-4 py-3 bg-white/5 rounded-2xl border border-white/10">
                <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 rounded-full bg-blue-400" />
                <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 rounded-full bg-blue-400" />
                <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 rounded-full bg-blue-400" />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-black/60 border-t border-white/10 backdrop-blur-2xl relative overflow-hidden z-20">
        {/* Subtle background glow for input area */}
        <div className="absolute inset-0 bg-gradient-to-t from-blue-600/10 to-transparent pointer-events-none" />
        
        <div className="max-w-4xl mx-auto space-y-4 relative z-10">
          {/* AI Model Switch Tabs */}
          <div className="flex items-center gap-2 p-1 glass border border-white/10 rounded-xl w-fit mx-auto">
            {(['Gemini', 'Claude', 'Dudo'] as const).map((core) => (
              <button
                key={core}
                onClick={() => onSelectCore(core)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                  selectedCore === core 
                    ? core === 'Gemini' ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                      : core === 'Claude' ? "bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]"
                      : "bg-pink-600 text-white shadow-[0_0_15px_rgba(219,39,119,0.4)]"
                    : "text-white/40 hover:text-white hover:bg-white/5"
                )}
              >
                {getCoreIcon(core)}
                {core}
              </button>
            ))}
          </div>

          {/* Custom Toolbar */}
          <div id="toolbar" className={cn(
            "flex items-center gap-1 p-1 glass border border-white/10 rounded-xl transition-all duration-500 backdrop-blur-md mx-auto w-fit",
            showToolbar ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none h-0 p-0 overflow-hidden"
          )}>
            <button className="ql-bold p-1.5 rounded-lg hover:bg-blue-500/20 text-white/60 hover:text-blue-400 transition-all"><Bold className="w-4 h-4" /></button>
            <button className="ql-italic p-1.5 rounded-lg hover:bg-indigo-500/20 text-white/60 hover:text-indigo-400 transition-all"><Italic className="w-4 h-4" /></button>
            <button className="ql-underline p-1.5 rounded-lg hover:bg-emerald-500/20 text-white/60 hover:text-emerald-400 transition-all"><Underline className="w-4 h-4" /></button>
            <button className="ql-strike p-1.5 rounded-lg hover:bg-rose-500/20 text-white/60 hover:text-rose-400 transition-all"><Strikethrough className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button className="ql-list p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all" value="bullet"><List className="w-4 h-4" /></button>
            <button className="ql-list p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all" value="ordered"><ListOrdered className="w-4 h-4" /></button>
            <button className="ql-link p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all"><LinkIcon className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <button 
              onClick={handleGenerateImageClick}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/20 transition-all text-xs font-display font-bold uppercase tracking-wider"
            >
              <Zap className="w-3.5 h-3.5" />
              Visual Synthesis
            </button>
          </div>

          <div className="relative flex items-end gap-2 md:gap-3 group/input">
            <button
              type="button"
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-blue-400 hover:bg-blue-400/10 transition-all duration-300"
              title="Voice Input"
            >
              <Mic className="w-5 h-5" />
            </button>

            <div className={cn(
              "flex-1 glass border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 shadow-2xl backdrop-blur-md min-h-[40px] flex flex-col",
              "group-focus-within/input:border-blue-500/50 group-focus-within/input:ring-1 group-focus-within/input:ring-blue-500/20 group-focus-within/input:bg-white/10"
            )}>
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={input}
                onChange={setInput}
                onKeyDown={handleKeyDown}
                modules={modules}
                formats={formats}
                placeholder="Transmit command to Nexus-7..."
                className="nexus-quill"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowToolbar(!showToolbar)}
                className={cn(
                  "p-3 rounded-xl border transition-all duration-300",
                  showToolbar 
                    ? "bg-blue-600/20 border-blue-500/50 text-blue-400 shadow-lg shadow-blue-500/10" 
                    : "bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10"
                )}
              >
                <Type className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSubmit()}
                disabled={(!input.replace(/<(.|\n)*?>/g, '').trim() && !input.includes('<img')) || isTyping}
                className={cn(
                  "p-3 rounded-xl transition-all duration-300 shadow-lg active:scale-95",
                  (!input.replace(/<(.|\n)*?>/g, '').trim() && !input.includes('<img')) || isTyping
                    ? "bg-white/5 text-white/20 border border-white/10 cursor-not-allowed"
                    : "bg-gradient-to-tr from-blue-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-blue-400/20"
                )}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />

          <p className="text-center text-[10px] text-white/20 font-mono uppercase tracking-widest">
            Nexus-7 Cognitive Architect • v2.0.60
          </p>
        </div>
      </div>

      <style>{`
        .nexus-quill .ql-container {
          border: none !important;
          font-family: inherit;
          font-size: 0.875rem;
          color: white;
          min-height: 40px;
        }
        .nexus-quill .ql-editor {
          padding: 0.75rem 1.25rem;
          min-height: 40px;
          max-height: 120px;
          overflow-y: auto;
        }
        .mask-gradient-b {
          mask-image: linear-gradient(to bottom, black 70%, transparent 100%);
        }
        .nexus-quill .ql-editor.ql-blank::before {
          color: rgba(255, 255, 255, 0.2);
          font-style: normal;
          left: 1.5rem;
        }
        .nexus-quill .ql-toolbar {
          display: none;
        }
        .nexus-quill .ql-editor strong {
          font-weight: bold;
          color: #60a5fa;
        }
        .nexus-quill .ql-editor em {
          font-style: italic;
          color: #a78bfa;
        }
        .rich-text-content strong {
          font-weight: bold;
          color: #60a5fa;
        }
        .rich-text-content em {
          font-style: italic;
          color: #a78bfa;
        }
        .rich-text-content img {
          max-width: 100%;
          border-radius: 0.75rem;
          margin: 0.5rem 0;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .rich-text-content p {
          margin-bottom: 0.5rem;
        }
        .rich-text-content p:last-child {
          margin-bottom: 0;
        }
        .rich-text-content ul, .rich-text-content ol {
          padding-left: 1.5rem;
          margin-bottom: 0.5rem;
        }
        .rich-text-content ul {
          list-style-type: disc;
        }
        .rich-text-content ol {
          list-style-type: decimal;
        }
        .rich-text-content a {
          color: #60a5fa;
          text-decoration: underline;
        }
        .highlight-keyword {
          background: linear-gradient(to right, rgba(96, 165, 250, 0.2), rgba(167, 139, 250, 0.2));
          color: #60a5fa;
          padding: 0 4px;
          border-radius: 4px;
          font-weight: 600;
          border-bottom: 1px solid rgba(96, 165, 250, 0.4);
        }
        .ql-snow .ql-picker {
          color: rgba(255, 255, 255, 0.6) !important;
        }
        .ql-snow .ql-picker-options {
          background-color: #18181b !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          border-radius: 0.5rem !important;
        }
        .ql-snow .ql-picker-item {
          color: rgba(255, 255, 255, 0.6) !important;
        }
        .ql-snow .ql-picker-item:hover {
          color: white !important;
          background-color: rgba(255, 255, 255, 0.05) !important;
        }
      `}</style>
    </div>
  );
}

function ActionButton({ icon, onClick, active, color = "blue" }: { icon: React.ReactNode, onClick: () => void, active?: boolean, color?: "blue" | "emerald" | "rose" | "amber" }) {
  const colorClasses = {
    blue: active ? "text-blue-400 bg-blue-400/10" : "text-white/20 hover:text-blue-400 hover:bg-blue-400/5",
    emerald: active ? "text-emerald-400 bg-emerald-400/10" : "text-white/20 hover:text-emerald-400 hover:bg-emerald-400/5",
    rose: active ? "text-rose-400 bg-rose-400/10" : "text-white/20 hover:text-rose-400 hover:bg-rose-400/5",
    amber: active ? "text-amber-400 bg-amber-400/10" : "text-white/20 hover:text-amber-400 hover:bg-amber-400/5",
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "p-1.5 rounded-md transition-all",
        colorClasses[color]
      )}
    >
      {icon}
    </button>
  );
}

const MessageItem = React.memo(({ msg, copiedId, handleCopy, onLike, onUnlike, onRetry, getCoreIcon }: {
  msg: Message;
  copiedId: string | null;
  handleCopy: (text: string, id: string) => void;
  onLike: (id: string) => void;
  onUnlike: (id: string) => void;
  onRetry: (id: string) => void;
  getCoreIcon: (core?: string) => React.ReactNode;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [shouldTruncate, setShouldTruncate] = useState(false);

  useEffect(() => {
    if (contentRef.current && msg.role === 'nexus') {
      setShouldTruncate(contentRef.current.scrollHeight > 300);
    }
  }, [msg.content]);

  const highlightKeywords = (text: string) => {
    const keywords = ['Nexus-7', 'Core', 'Cognitive', 'Architect', 'Neural', 'Synthesis', 'Pro', 'Dudo', 'Gemini', 'Claude'];
    let highlightedText = text;
    keywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<span class="highlight-keyword">$1</span>');
    });
    return highlightedText;
  };

  const getCoreColors = (core?: string) => {
    switch (core) {
      case 'Dudo': return {
        bg: 'bg-pink-600/10 hover:bg-pink-600/20',
        border: 'border-pink-500/20',
        text: 'text-pink-100',
        accent: 'text-pink-400',
        glow: 'shadow-pink-500/10'
      };
      case 'Claude': return {
        bg: 'bg-indigo-600/10 hover:bg-indigo-600/20',
        border: 'border-indigo-500/20',
        text: 'text-indigo-100',
        accent: 'text-indigo-400',
        glow: 'shadow-indigo-500/10'
      };
      case 'Gemini':
      default: return {
        bg: 'bg-blue-600/10 hover:bg-blue-600/20',
        border: 'border-blue-500/20',
        text: 'text-blue-100',
        accent: 'text-blue-400',
        glow: 'shadow-blue-500/10'
      };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn("flex", msg.role === 'user' ? 'justify-end' : 'justify-start')}
    >
      <div className={cn("flex gap-3 md:gap-4 max-w-[92%] lg:max-w-[80%]", msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
        <div className={cn(
          "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center flex-shrink-0 border border-white/10 shadow-lg",
          msg.role === 'user' ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-purple-500/20' : 'bg-white/5 text-blue-400 shadow-blue-500/20'
        )}>
          {msg.role === 'user' ? <User className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
        </div>
        <div className={cn("flex flex-col gap-2", msg.role === 'user' ? 'items-end' : 'items-start')}>
          {msg.content ? (
            <div className={cn(
              "px-4 py-3 md:px-5 md:py-4 rounded-2xl text-xs md:text-sm leading-relaxed shadow-2xl transition-all duration-300 relative group/msg",
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-purple-600/90 to-indigo-700/90 text-white rounded-tr-none border border-purple-400/20 backdrop-blur-md' 
                : cn(
                    'text-white/90 rounded-tl-none backdrop-blur-xl border',
                    getCoreColors(msg.core).bg,
                    getCoreColors(msg.core).border,
                    getCoreColors(msg.core).glow
                  )
            )}>
              <div 
                ref={contentRef}
                className={cn(
                  "prose prose-invert prose-sm md:prose-base max-w-none transition-all duration-500 overflow-hidden",
                  shouldTruncate && !isExpanded ? "max-h-[300px] mask-gradient-b" : "max-h-none"
                )}
              >
                {msg.role === 'user' && msg.content.includes('<') ? (
                  <div dangerouslySetInnerHTML={{ __html: msg.content }} className="rich-text-content" />
                ) : (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => {
                        if (msg.role === 'nexus') {
                          const isSimpleText = React.Children.toArray(children).every(child => typeof child === 'string');
                          if (isSimpleText) {
                            return <p dangerouslySetInnerHTML={{ __html: highlightKeywords(React.Children.toArray(children).join('')) }} />;
                          }
                        }
                        return <p>{children}</p>;
                      },
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || "");
                        const isBlock = !inline;

                        if (isBlock) {
                          return (
                            <div className="relative group my-4">
                              <div className="absolute right-2 top-2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0 flex items-center gap-2">
                                {match && (
                                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest bg-black/40 px-2 py-1 rounded border border-white/5 backdrop-blur-sm">
                                    {match[1]}
                                  </span>
                                )}
                                <button
                                  onClick={() => handleCopy(String(children).replace(/\n$/, ""), msg.id + "-code")}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/60 hover:bg-blue-600/80 text-white/80 hover:text-white transition-all border border-white/10 backdrop-blur-md shadow-2xl"
                                >
                                  {copiedId === msg.id + "-code" ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span className="text-[10px] font-bold uppercase tracking-wider">Copy Code</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              {match ? (
                                <SyntaxHighlighter
                                  style={atomDark}
                                  language={match[1]}
                                  PreTag="div"
                                  className="rounded-xl !bg-black/40 !p-4 border border-white/5"
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, "")}
                                </SyntaxHighlighter>
                              ) : (
                                <pre className="rounded-xl bg-black/40 p-4 border border-white/5 overflow-x-auto">
                                  <code className={cn("text-blue-100", className)} {...props}>
                                    {children}
                                  </code>
                                </pre>
                              )}
                            </div>
                          );
                        }

                        return (
                          <code className={cn("bg-blue-500/10 px-1.5 py-0.5 rounded text-blue-300 border border-blue-500/20", className)} {...props}>
                            {children}
                          </code>
                        );
                      },
                      strong: ({ children }) => <strong className="text-blue-400 font-bold">{children}</strong>,
                      em: ({ children }) => <em className="text-indigo-300 italic">{children}</em>,
                      a: ({ children, href }) => <a href={href} className="text-blue-400 underline hover:text-blue-300 transition-colors" target="_blank" rel="noopener noreferrer">{children}</a>,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                )}
              </div>

              {shouldTruncate && (
                <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {isExpanded ? (
                    <><ChevronUp className="w-3 h-3" /> Collapse Response</>
                  ) : (
                    <><ChevronDown className="w-3 h-3" /> Read More</>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="px-5 py-4 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none backdrop-blur-md shadow-xl">
              <div className="flex gap-1.5">
                <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
              </div>
            </div>
          )}
          
          {msg.role === 'nexus' && msg.content && (
            <div className="flex items-center gap-4 px-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-white/20">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              
              <div className="flex items-center gap-1 ml-2 opacity-0 group-hover/msg:opacity-100 transition-opacity">
                <ActionButton icon={<Copy className="w-3 h-3" />} onClick={() => handleCopy(msg.content, msg.id)} active={copiedId === msg.id} color="blue" />
                <ActionButton icon={<ThumbsUp className="w-3 h-3" />} onClick={() => onLike(msg.id)} active={msg.liked} color="emerald" />
                <ActionButton icon={<ThumbsDown className="w-3 h-3" />} onClick={() => onUnlike(msg.id)} active={msg.unliked} color="rose" />
                <ActionButton icon={<RotateCcw className="w-3 h-3" />} onClick={() => onRetry(msg.id)} color="amber" />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});

MessageItem.displayName = "MessageItem";
