"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ProgressRing } from "@/components/progress-ring";
import { Toast } from "@/components/toast";

type Supplement = {
  id: string;
  name: string;
  dosage: string;
  scheduleTime: string;
  quantity: number;
  frequency: string;
  logs: { id: string; takenAt: string; status: string }[];
};

const now = () => new Date();
const todayStart = () => {
  const d = now();
  d.setHours(0, 0, 0, 0);
  return d;
};
const parseTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
const isOverdue = (scheduleTime: string, logsToday: { takenAt: string }[]) => {
  const scheduled = parseTime(scheduleTime);
  if (scheduled < todayStart()) return false;
  if (scheduled > now()) return false;
  const taken = logsToday.some((l) => {
    const takenAt = new Date(l.takenAt);
    return takenAt >= todayStart() && takenAt <= new Date(scheduled.getTime() + 60 * 60 * 1000);
  });
  return !taken;
};
const isTakenToday = (logsToday: { takenAt: string }[], scheduleTime: string) => {
  const scheduled = parseTime(scheduleTime);
  return logsToday.some((l) => {
    const takenAt = new Date(l.takenAt);
    return takenAt >= todayStart() && takenAt.getTime() <= scheduled.getTime() + 60 * 60 * 1000;
  });
};

function getDosesPerDay(frequency: string): number {
  if (frequency === "twice_daily") return 2;
  if (frequency === "weekly") return 1 / 7;
  return 1;
}

function formatSnoozeTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 380, damping: 28 },
  },
};

type Stats = {
  adherenceThisWeek: number;
  mostConsistentDay: string;
  runningLow: { id: string; name: string; daysLeft: number; quantity: number }[];
};

export function DashboardClient() {
  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "info" | "success" | "warning" | "error" } | null>(null);
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});

  const fetchSupplements = useCallback(async () => {
    const [supRes, statsRes] = await Promise.all([
      fetch("/api/supplements"),
      fetch("/api/stats"),
    ]);
    if (supRes.ok) {
      const data = await supRes.json();
      setSupplements(data);
    }
    if (statsRes.ok) {
      const data = await statsRes.json();
      setStats(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSupplements();
  }, [fetchSupplements]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const markTaken = async (id: string, name: string) => {
    const res = await fetch(`/api/supplements/${id}/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setToast({ message: `${name} marked as taken`, type: "success" });
      fetchSupplements();
    }
  };

  const snooze = (id: string, name: string) => {
    const until = Date.now() + 30 * 60 * 1000;
    setSnoozedUntil((p) => ({ ...p, [id]: until }));
    setToast({ message: `${name} — remind again at ${formatSnoozeTime(until)}`, type: "info" });
  };

  const handleReorder = (name: string) => {
    setToast({ message: `Reorder: ${name}. Add your preferred brand to cart when ready.`, type: "info" });
  };

  const takenToday = supplements.filter((s) =>
    isTakenToday(s.logs, s.scheduleTime)
  ).length;
  const totalToday = supplements.length;
  const overdueCount = supplements.filter((s) => {
    const snoozeEnd = snoozedUntil[s.id];
    if (snoozeEnd && Date.now() < snoozeEnd) return false;
    return isOverdue(s.scheduleTime, s.logs);
  }).length;
  const progress = totalToday ? Math.round((takenToday / totalToday) * 100) : 0;

  const greeting = (() => {
    const h = now().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();
  const dateStr = now().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const timeStr = now().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
            className="w-14 h-14 rounded-full border-3 border-indigo-200 border-t-indigo-500"
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-indigo-500/10 shimmer"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center gap-2"
        >
          <div className="h-3 w-24 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="h-full w-1/2 rounded-full bg-indigo-400"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
            />
          </div>
          <p className="text-slate-500 text-sm font-medium">Loading your day...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-full pb-4">
      {/* Hero card — full width within container */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative overflow-hidden rounded-2xl md:rounded-3xl pt-6 pb-8 px-6 md:px-8 text-white -mx-4 md:-mx-0"
        style={{
          background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #7c3aed 100%)",
          boxShadow: "0 20px 50px -20px rgba(99, 102, 241, 0.45), 0 0 0 1px rgba(255,255,255,0.08) inset",
        }}
      >
        {/* Geometric accent — circle */}
        <motion.div
          className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/10"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 25 }}
        />
        <motion.div
          className="absolute right-8 top-4 w-20 h-20 rounded-full bg-white/5"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 25 }}
        />
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background: "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.2) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 40%)",
          }}
          animate={{ opacity: [0.2, 0.35, 0.2] }}
          transition={{ repeat: Infinity, duration: 4 }}
        />
        <motion.p
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-white/90 text-sm font-medium"
        >
          {greeting}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="text-2xl font-bold mt-1 tracking-tight"
        >
          {dateStr}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="text-white/80 text-sm mt-0.5"
        >
          {timeStr}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 24 }}
          className="flex items-center gap-5 mt-6"
        >
          <div className="relative">
            <ProgressRing progress={progress} size={76} />
          </div>
          <div className="flex-1 grid grid-cols-3 gap-3">
            {[
              { value: takenToday, label: "Taken", color: "text-emerald-200" },
              { value: totalToday - takenToday - overdueCount, label: "Remaining", color: "text-white/90" },
              { value: overdueCount, label: "Overdue", color: "text-rose-200" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + i * 0.05 }}
                className="text-center"
              >
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-white/70 mt-0.5">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
        {takenToday > 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 25, delay: 0.4 }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-sm font-semibold border border-white/20"
          >
            <span className="text-lg">🔥</span>
            {takenToday} day streak
          </motion.div>
        )}
      </motion.div>

      {/* Progress Intelligence */}
      {stats && supplements.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 rounded-2xl bg-white/90 border border-slate-200/80 shadow-card p-4 md:p-5"
        >
          <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
            <span className="text-lg">📈</span> Progress
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500 font-medium">This week</p>
              <p className="text-xl font-bold text-indigo-600">{stats.adherenceThisWeek}%</p>
              <p className="text-xs text-slate-600">doses taken</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500 font-medium">Most consistent</p>
              <p className="text-lg font-bold text-slate-800">{stats.mostConsistentDay}</p>
              <p className="text-xs text-slate-600">by day of week</p>
            </div>
            {stats.runningLow.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 sm:col-span-2 lg:col-span-1">
                <p className="text-xs text-amber-800 font-medium">Running low</p>
                <ul className="mt-1 space-y-1">
                  {stats.runningLow.slice(0, 3).map((r) => (
                    <li key={r.id} className="text-sm font-semibold text-amber-900">
                      {r.name} — {r.daysLeft} day{r.daysLeft !== 1 ? "s" : ""} left
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* Supplement list */}
      <div className="pt-6 md:pt-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <motion.h2
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg font-bold text-slate-800"
          >
            Today&apos;s supplements
          </motion.h2>
          <Link
            href="/chat"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            Suggestions with AI →
          </Link>
        </div>
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid gap-3 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {supplements.map((s) => {
              const taken = isTakenToday(s.logs, s.scheduleTime);
              const snoozeEnd = snoozedUntil[s.id];
              const isSnoozed = snoozeEnd && Date.now() < snoozeEnd;
              const overdue = !taken && !isSnoozed && isOverdue(s.scheduleTime, s.logs);
              const statusColor = taken
                ? "from-emerald-400 to-emerald-600 shadow-emerald-500/30"
                : overdue
                ? "from-rose-400 to-rose-500 shadow-rose-500/30"
                : "from-indigo-400 to-indigo-600 shadow-indigo-500/30";
              return (
                <motion.div
                  key={s.id}
                  layout
                  variants={item}
                  exit={{ opacity: 0, x: -24, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  whileHover={{ y: -2, transition: { duration: 0.2 } }}
                  whileTap={{ scale: 0.99 }}
                  className="bg-white rounded-2xl shadow-card border border-slate-100/80 p-4 overflow-hidden"
                >
                  <div className="flex items-start gap-4">
                    <motion.div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${statusColor} flex items-center justify-center text-xl shadow-lg relative`}
                      whileHover={{ scale: 1.06, rotate: 3 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    >
                      {taken ? (
                        <span className="text-2xl" aria-hidden>✓</span>
                      ) : (
                        "💊"
                      )}
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-slate-900">{s.name}</p>
                        {(() => {
                          const dosesPerDay = getDosesPerDay(s.frequency);
                          const daysLeft = dosesPerDay > 0 ? Math.floor(s.quantity / dosesPerDay) : 0;
                          const low = daysLeft < 7 && daysLeft >= 0;
                          return (
                            <>
                              <span className="text-xs text-slate-500 font-medium">
                                {daysLeft >= 0 ? `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left` : "—"}
                              </span>
                              {low && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                                  Running low
                                </span>
                              )}
                            </>
                          );
                        })()}
                      </div>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {s.dosage} · {s.scheduleTime}
                      </p>
                      {snoozeEnd && Date.now() < snoozeEnd && (
                        <p className="text-xs text-amber-600 font-medium mt-1">
                          Remind again at {formatSnoozeTime(snoozeEnd)}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {!taken && (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => markTaken(s.id, s.name)}
                              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-md shadow-emerald-500/25"
                            >
                              Mark Taken
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => snooze(s.id, s.name)}
                              className="px-3.5 py-2 rounded-xl bg-amber-100 text-amber-800 text-sm font-semibold"
                            >
                              Snooze
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => markTaken(s.id, s.name)}
                              className="px-3.5 py-2 rounded-xl bg-indigo-100 text-indigo-700 text-sm font-semibold"
                            >
                              Take Now
                            </motion.button>
                          </>
                        )}
                        {taken && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-1.5 text-sm text-emerald-600 font-semibold"
                          >
                            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold" aria-label="Taken">✓</span>
                            Taken today
                          </motion.span>
                        )}
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleReorder(s.name)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
                        >
                          Reorder
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
        {supplements.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 px-4"
          >
            <motion.span
              className="text-5xl block mb-4"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              💊
            </motion.span>
            <p className="text-slate-500 font-medium">No supplements yet</p>
            <p className="text-slate-400 text-sm mt-1">Add one from the Add tab</p>
          </motion.div>
        )}
      </div>

      <Toast
        message={toast?.message ?? ""}
        visible={!!toast}
        type={toast?.type ?? "info"}
      />
    </div>
  );
}
