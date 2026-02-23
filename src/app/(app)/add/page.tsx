"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const FREQUENCIES = [
  { id: "daily", label: "Daily" },
  { id: "twice_daily", label: "Twice daily" },
  { id: "weekly", label: "Weekly" },
];

const formItem = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, type: "spring" as const, stiffness: 300, damping: 28 },
  }),
};

export default function AddSupplementPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [scheduleTime, setScheduleTime] = useState("08:00");
  const [quantity, setQuantity] = useState(30);
  const [frequency, setFrequency] = useState("daily");
  const [loading, setLoading] = useState(false);
  const [suggestedReason, setSuggestedReason] = useState<string | null>(null);

  const fetchSuggestedTime = useCallback(async () => {
    if (!name.trim()) return;
    try {
      const res = await fetch(`/api/suggested-time?name=${encodeURIComponent(name.trim())}`);
      if (res.ok) {
        const { suggestedTime, reason } = await res.json();
        setScheduleTime(suggestedTime);
        setSuggestedReason(reason);
      }
    } catch {
      setSuggestedReason(null);
    }
  }, [name]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/supplements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          dosage: dosage.trim() || "—",
          scheduleTime,
          quantity,
          frequency,
        }),
      });
      if (res.ok) {
        router.push(`/chat?new=${encodeURIComponent(name.trim())}`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="max-w-lg mx-auto"
    >
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-2xl font-bold text-slate-900 mb-2"
      >
        Add supplement
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="text-slate-500 text-sm mb-6"
      >
        Fill in the details below
      </motion.p>
      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          { label: "Name", value: name, set: setName, placeholder: "e.g. Vitamin D", required: true, type: "text" as const },
          { label: "Dosage", value: dosage, set: setDosage, placeholder: "e.g. 500mg", required: false, type: "text" as const },
        ].map((field, i) => (
          <motion.div key={field.label} variants={formItem} initial="hidden" animate="show" custom={i}>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{field.label}</label>
            <motion.input
              type={field.type}
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              required={field.required}
              placeholder={field.placeholder}
              whileFocus={{ scale: 1.01 }}
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
            />
          </motion.div>
        ))}
        <motion.div variants={formItem} initial="hidden" animate="show" custom={2}>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="block text-sm font-semibold text-slate-700">Schedule time</label>
            <motion.button
              type="button"
              onClick={fetchSuggestedTime}
              disabled={!name.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ⏱️ Get AI suggested time
            </motion.button>
          </div>
          <motion.input
            type="time"
            value={scheduleTime}
            onChange={(e) => { setScheduleTime(e.target.value); setSuggestedReason(null); }}
            whileFocus={{ scale: 1.01 }}
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
          />
          {suggestedReason && (
            <p className="mt-1.5 text-xs text-indigo-600 font-medium">{suggestedReason}</p>
          )}
        </motion.div>
        <motion.div variants={formItem} initial="hidden" animate="show" custom={3}>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Remaining doses (for reorder alerts)</label>
          <motion.input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
            whileFocus={{ scale: 1.01 }}
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
          />
        </motion.div>
        <motion.div variants={formItem} initial="hidden" animate="show" custom={4}>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Frequency</label>
          <div className="flex gap-2">
            {FREQUENCIES.map((f, i) => (
              <motion.button
                key={f.id}
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setFrequency(f.id)}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                  frequency === f.id
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
        <motion.button
          type="submit"
          disabled={loading}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-xl shadow-indigo-500/30 disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white"
              />
              Saving...
            </>
          ) : (
            "Save supplement"
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}
