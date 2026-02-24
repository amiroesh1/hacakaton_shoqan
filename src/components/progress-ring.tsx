"use client";

import { motion } from "framer-motion";

const SIZE = 72;
const STROKE = 6;

export function ProgressRing({ progress, size = SIZE }: { progress: number; size?: number }) {
  const r = (size - STROKE) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (progress / 100) * c;

  const isComplete = progress >= 100;

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="relative"
    >
      {isComplete && (
        <motion.div
          className="absolute inset-0 rounded-full bg-white/20"
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        />
      )}
      <motion.svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={`rotate-[-90deg] ${isComplete ? "drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]" : "drop-shadow-[0_0_12px_rgba(99,102,241,0.35)]"}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={STROKE}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#progressGrad)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          className="progress-ring-circle"
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ strokeDasharray: c }}
        />
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a5b4fc" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </motion.svg>
      <motion.span
        className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white drop-shadow-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {progress}%
      </motion.span>
    </motion.div>
  );
}
