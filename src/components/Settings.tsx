import React from 'react';
import { motion } from 'motion/react';
import { X, User, Palette, Bell, Settings as SettingsIcon } from 'lucide-react';
import { UserSettings, Theme } from '../types';

interface SettingsProps {
  settings: UserSettings;
  onUpdate: (settings: UserSettings) => void;
  onClose: () => void;
}

export default function Settings({ settings, onUpdate, onClose }: SettingsProps) {
  const themes: { id: Theme; label: string; colors: string }[] = [
    { id: 'Cyber', label: 'Cyber Blue', colors: 'bg-blue-600' },
    { id: 'Minimal', label: 'Minimal Dark', colors: 'bg-zinc-800' },
    { id: 'Vibrant', label: 'Vibrant Purple', colors: 'bg-purple-600' },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-xl font-display font-medium flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-blue-400" />
            System Configuration
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-display text-white/30 uppercase tracking-widest">
              <User className="w-3.5 h-3.5" />
              Identity
            </div>
            <div className="space-y-2">
              <label className="text-sm text-white/60">User Designation</label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => onUpdate({ ...settings, userName: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-all"
                placeholder="Enter your name"
              />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-display text-white/30 uppercase tracking-widest">
              <Palette className="w-3.5 h-3.5" />
              Visual Interface
            </div>
            <div className="grid grid-cols-3 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdate({ ...settings, theme: t.id })}
                  className={`p-4 rounded-2xl border transition-all text-left space-y-2 ${
                    settings.theme === t.id ? 'bg-blue-600/10 border-blue-500' : 'bg-white/5 border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full ${t.colors}`} />
                  <span className="text-xs font-medium block">{t.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-display text-white/30 uppercase tracking-widest">
              <Bell className="w-3.5 h-3.5" />
              Neural Notifications
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm text-white/80">Enable Proactive Alerts</span>
              <button
                onClick={() => onUpdate({ ...settings, notifications: !settings.notifications })}
                className={`w-12 h-6 rounded-full transition-all relative ${settings.notifications ? 'bg-blue-600' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.notifications ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          </section>
        </div>

        <div className="p-6 bg-black/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-display font-medium hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}
