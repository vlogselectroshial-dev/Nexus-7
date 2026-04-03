import React from 'react';
import { motion } from 'motion/react';
import { Brain, LogIn, Sparkles, Shield, Zap } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

export default function Login() {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Nexus-7 Auth Error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="z-10 flex flex-col items-center text-center space-y-12 max-w-lg"
      >
        {/* Intro Logo */}
        <div className="relative">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 1, type: "spring" }}
            className="w-32 h-32 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-[0_0_50px_rgba(37,99,235,0.4)] relative z-10"
          >
            <Brain className="w-16 h-16 text-white" />
          </motion.div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-4 border border-white/5 rounded-[40px] opacity-50"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-8 border border-white/5 rounded-[48px] opacity-30"
          />
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-display font-bold tracking-tighter uppercase bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
            Nexus-7
          </h1>
          <p className="text-white/40 font-display uppercase tracking-[0.3em] text-xs">
            Cognitive Architect System
          </p>
        </div>

        <div className="grid grid-cols-3 gap-8 w-full py-8 border-y border-white/5">
          <div className="flex flex-col items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="text-[10px] font-display text-white/40 uppercase tracking-widest">Secure</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-[10px] font-display text-white/40 uppercase tracking-widest">Neural</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <span className="text-[10px] font-display text-white/40 uppercase tracking-widest">Instant</span>
          </div>
        </div>

        <button
          onClick={handleLogin}
          className="group relative w-full py-4 rounded-2xl bg-white text-black font-display font-bold uppercase tracking-widest transition-all hover:bg-blue-50 active:scale-[0.98] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center gap-3 relative z-10">
            <LogIn className="w-5 h-5" />
            Initialize Connection
          </div>
        </button>

        <p className="text-[10px] text-white/20 font-display uppercase tracking-widest">
          Protocol v2.0.60 • Authorized Access Only
        </p>
      </motion.div>
    </div>
  );
}
