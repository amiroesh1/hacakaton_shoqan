"use client";

import { motion, AnimatePresence } from "framer-motion";

export type ToastType = "info" | "success" | "warning" | "error";

const config: Record<ToastType, { bg: string; icon: string; shadow: string }> = {
  info: {
    bg: "bg-indigo-500",
    icon: "💡",
    shadow: "shadow-[0_8px_32px_-4px_rgba(99,102,241,0.4)]",
  },
  success: {
    bg: "bg-emerald-500",
    icon: "✓",
    shadow: "shadow-[0_8px_32px_-4px_rgba(16,185,129,0.4)]",
  },
  warning: {
    bg: "bg-amber-500",
    icon: "⏰",
    shadow: "shadow-[0_8px_32px_-4px_rgba(245,158,11,0.4)]",
  },
  error: {
    bg: "bg-rose-500",
    icon: "!",
    shadow: "shadow-[0_8px_32px_-4px_rgba(244,63,94,0.4)]",
  },
};

export function Toast({
  message,
  visible,
  type = "info",
}: {
  message: string;
  visible: boolean;
  type?: ToastType;
}) {
  const { bg, icon, shadow } = config[type];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
          className={`fixed z-[60] ${bg} ${shadow} text-white px-5 py-3.5 rounded-2xl flex items-center gap-3
            bottom-24 left-1/2 -translate-x-1/2 max-w-[calc(100vw-2rem)] md:bottom-8 md:left-auto md:right-8 md:translate-x-0 md:max-w-sm`}
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 25, delay: 0.05 }}
            className="text-lg w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold"
          >
            {icon}
          </motion.span>
          <span className="font-medium text-sm">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
