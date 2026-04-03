import React from "react";
import { motion } from "motion/react";
import { Activity, Heart, Zap, Brain } from "lucide-react";
import { BiometricData } from "../types";
import { AreaChart, Area, ResponsiveContainer, YAxis } from "recharts";

interface BiometricFeedProps {
  data: BiometricData;
  history: BiometricData[];
}

export default function BiometricFeed({ data, history }: BiometricFeedProps) {
  const chartData = history.map((d, i) => ({
    time: i,
    heartRate: d.heartRate,
    stress: d.stressLevel,
    focus: d.focusLevel,
    energy: d.energy,
  }));

  return (
    <div className="flex flex-col gap-4 p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-display tracking-widest text-white/50 uppercase">Biometric Core</h3>
        <Activity className="w-4 h-4 text-blue-400 animate-pulse" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<Heart className="w-4 h-4 text-rose-400" />}
          label="Heart Rate"
          value={data.heartRate}
          unit="BPM"
          color="rose"
        />
        <StatCard
          icon={<Zap className="w-4 h-4 text-amber-400" />}
          label="Energy"
          value={data.energy}
          unit="%"
          color="amber"
        />
        <StatCard
          icon={<Brain className="w-4 h-4 text-indigo-400" />}
          label="Focus"
          value={data.focusLevel}
          unit="%"
          color="indigo"
        />
        <StatCard
          icon={<Activity className="w-4 h-4 text-emerald-400" />}
          label="Stress"
          value={data.stressLevel}
          unit="%"
          color="emerald"
        />
      </div>

      <div className="h-24 w-full mt-4 opacity-50">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorHeart" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fb7185" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#fb7185" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
            <Area
              type="monotone"
              dataKey="heartRate"
              stroke="#fb7185"
              fillOpacity={1}
              fill="url(#colorHeart)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  color: string;
}

function StatCard({ icon, label, value, unit, color }: StatCardProps) {
  return (
    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[10px] font-mono text-white/30 uppercase">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-display font-medium text-white">{value}</span>
        <span className="text-[10px] font-mono text-white/30">{unit}</span>
      </div>
    </div>
  );
}
