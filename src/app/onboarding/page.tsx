"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const GOALS = [
  { id: "sleep", label: "Better sleep", icon: "😴" },
  { id: "energy", label: "More energy", icon: "⚡" },
  { id: "gym", label: "Gym performance", icon: "💪" },
  { id: "focus", label: "Focus & clarity", icon: "🎯" },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [goals, setGoals] = useState<string[]>([]);
  const [supplements, setSupplements] = useState<string[]>([]);
  const [inputSupplement, setInputSupplement] = useState("");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [mealTimes, setMealTimes] = useState(["08:00", "13:00", "19:00"]);
  const [sleepTime, setSleepTime] = useState("22:00");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggleGoal = (id: string) => {
    setGoals((p) => (p.includes(id) ? p.filter((g) => g !== id) : [...p, id]));
  };

  const addSupplement = () => {
    const v = inputSupplement.trim();
    if (v && !supplements.includes(v)) {
      setSupplements((p) => [...p, v]);
      setInputSupplement("");
    }
  };

  const removeSupplement = (s: string) => {
    setSupplements((p) => p.filter((x) => x !== s));
  };

  const save = async () => {
    setLoading(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goals,
          initialSupplements: supplements,
          wakeTime,
          mealTimes,
          sleepTime,
        }),
      });
      router.push("/");
      router.refresh();
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden relative flex flex-col items-center px-4 py-12">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/60 via-white to-slate-50/60" />
      <motion.div
        className="absolute top-0 left-0 right-0 h-72 bg-gradient-to-b from-indigo-200/20 to-transparent pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      />
      <div className="relative z-10 w-full max-w-2xl">
        {/* Step indicator */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 mb-8"
        >
          {[1, 2, 3].map((s) => (
            <motion.div
              key={s}
              className={`h-2 flex-1 rounded-full overflow-hidden ${step >= s ? "" : "bg-slate-200"}`}
              initial={false}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.4 }}
            >
              {step >= s ? (
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  style={{ transformOrigin: "left" }}
                />
              ) : null}
            </motion.div>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="space-y-6"
            >
              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-slate-900"
              >
                What are your goals?
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 }}
                className="text-slate-500 font-medium"
              >
                Select what you want to improve (optional)
              </motion.p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {GOALS.map((g, i) => (
                  <motion.button
                    key={g.id}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => toggleGoal(g.id)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${
                      goals.includes(g.id)
                        ? "border-indigo-500 bg-indigo-50 shadow-lg shadow-indigo-500/20"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
                    }`}
                  >
                    <span className="text-3xl block">{g.icon}</span>
                    <p className="font-bold text-slate-900 mt-2">{g.label}</p>
                  </motion.button>
                ))}
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setStep(2)}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-xl shadow-indigo-500/30"
              >
                Continue
              </motion.button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-slate-900">Add supplements</h2>
              <p className="text-slate-500 font-medium">Start with a few you already take</p>
              <div className="flex gap-2">
                <motion.input
                  type="text"
                  value={inputSupplement}
                  onChange={(e) => setInputSupplement(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSupplement())}
                  placeholder="e.g. Vitamin D"
                  whileFocus={{ scale: 1.01 }}
                  className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={addSupplement}
                  className="px-5 py-3.5 rounded-2xl bg-indigo-100 text-indigo-700 font-bold"
                >
                  Add
                </motion.button>
              </div>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {supplements.map((s) => (
                    <motion.span
                      key={s}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ type: "spring", stiffness: 400, damping: 28 }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-800 text-sm font-semibold"
                    >
                      {s}
                      <motion.button
                        type="button"
                        onClick={() => removeSupplement(s)}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        className="text-indigo-600 hover:text-indigo-800 w-5 h-5 rounded-full hover:bg-indigo-200 flex items-center justify-center"
                      >
                        ×
                      </motion.button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
              <div className="flex gap-3 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-2xl border-2 border-slate-300 text-slate-700 font-bold"
                >
                  Back
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-xl shadow-indigo-500/30"
                >
                  Continue
                </motion.button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-slate-900">Your daily routine</h2>
              <p className="text-slate-500 font-medium">We will use this for reminders</p>
              {["Wake up", "Main meals", "Sleep time"].map((label, idx) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
                  {label === "Wake up" && (
                    <input
                      type="time"
                      value={wakeTime}
                      onChange={(e) => setWakeTime(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 outline-none transition"
                    />
                  )}
                  {label === "Main meals" && (
                    <input
                      type="text"
                      value={mealTimes.join(", ")}
                      onChange={(e) =>
                        setMealTimes(
                          e.target.value
                            .split(/[\s,]+/)
                            .filter(Boolean)
                            .slice(0, 5)
                        )
                      }
                      placeholder="08:00, 13:00, 19:00"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 outline-none transition"
                    />
                  )}
                  {label === "Sleep time" && (
                    <input
                      type="time"
                      value={sleepTime}
                      onChange={(e) => setSleepTime(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-500 outline-none transition"
                    />
                  )}
                </motion.div>
              ))}
              <div className="flex gap-3 pt-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep(2)}
                  className="flex-1 py-3.5 rounded-2xl border-2 border-slate-300 text-slate-700 font-bold"
                >
                  Back
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={save}
                  disabled={loading}
                  className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-xl shadow-indigo-500/30 disabled:opacity-70"
                >
                  {loading ? (
                    <motion.span animate={{ opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                      Saving...
                    </motion.span>
                  ) : (
                    "Get started"
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
