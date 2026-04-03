import { motion } from "motion/react";
import { NexusState } from "../types";

interface AmbientGlowProps {
  state: NexusState;
  mood: number; // 0 to 1
}

export default function AmbientGlow({ state, mood }: AmbientGlowProps) {
  const getGlowColor = () => {
    if (state === 'DeepReasoning') return 'rgba(100, 149, 237, 0.2)'; // Cornflower Blue
    if (state === 'Task') return 'rgba(0, 255, 127, 0.15)'; // Spring Green
    if (state === 'Accessibility') return 'rgba(255, 215, 0, 0.2)'; // Gold
    
    // Ambient color based on mood
    const hue = 200 + (mood * 100); // 200 (blue) to 300 (purple)
    return `hsla(${hue}, 70%, 50%, 0.15)`;
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <motion.div
        animate={{
          backgroundColor: getGlowColor(),
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -inset-[50%] blur-[120px] rounded-full will-change-transform"
      />
      <motion.div
        animate={{
          backgroundColor: getGlowColor(),
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
        className="absolute -inset-[30%] blur-[100px] rounded-full translate-x-1/4 translate-y-1/4 will-change-transform"
      />
    </div>
  );
}
