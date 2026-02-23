"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Toast } from "@/components/toast";

type Supplement = {
  id: string;
  name: string;
  dosage: string;
  scheduleTime: string;
  quantity: number;
  frequency: string;
};

function getDosesPerDay(frequency: string): number {
  if (frequency === "twice_daily") return 2;
  if (frequency === "weekly") return 1 / 7;
  return 1;
}

export default function SupplementsPage() {
  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/supplements")
      .then((r) => r.json())
      .then(setSupplements)
      .finally(() => setLoading(false));
  }, []);

  const deleteOne = async (id: string) => {
    if (!confirm("Delete this supplement?")) return;
    await fetch(`/api/supplements/${id}`, { method: "DELETE" });
    setSupplements((p) => p.filter((s) => s.id !== id));
  };

  const reorder = (name: string) => {
    setToast(`Reorder: ${name}. Add your preferred brand when ready.`);
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] gap-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 rounded-full border-2 border-indigo-200 border-t-indigo-500"
        />
        <p className="text-slate-500 font-medium">Loading...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="px-6 py-8"
    >
      <div className="flex items-center justify-between mb-6">
        <motion.h1
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-bold text-slate-900"
        >
          Supplements
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Link
            href="/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/30"
          >
            <span>+</span> Add
          </Link>
        </motion.div>
      </div>
      <motion.div
        className="grid gap-3 md:grid-cols-2 md:gap-4"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
        }}
      >
        <AnimatePresence mode="popLayout">
          {supplements.map((s) => (
            <motion.div
              key={s.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0 },
              }}
              exit={{ opacity: 0, x: -24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <motion.div
                  className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-xl shadow-lg shadow-indigo-500/25"
                  whileHover={{ scale: 1.08, rotate: 4 }}
                >
                  💊
                </motion.div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-slate-900">{s.name}</p>
                    {(() => {
                      const dosesPerDay = getDosesPerDay(s.frequency);
                      const daysLeft = dosesPerDay > 0 ? Math.floor(s.quantity / dosesPerDay) : 0;
                      const low = daysLeft < 7 && daysLeft >= 0;
                      return (
                        <>
                          <span className="text-xs text-slate-500">{daysLeft >= 0 ? `${daysLeft}d left` : "—"}</span>
                          {low && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                              Running low
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  <p className="text-sm text-slate-500">{s.dosage} · {s.scheduleTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => reorder(s.name)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
                >
                  Reorder
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => deleteOne(s.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                  className="text-rose-500 text-sm font-bold px-3 py-2 rounded-xl hover:bg-rose-50"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {supplements.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <motion.span
            className="text-5xl block mb-4"
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            💊
          </motion.span>
          <p className="text-slate-500 font-medium">No supplements</p>
          <p className="text-slate-400 text-sm mt-1">Add one from the Add tab</p>
        </motion.div>
      )}
      <Toast message={toast ?? ""} visible={!!toast} type="info" />
    </motion.div>
  );
}
