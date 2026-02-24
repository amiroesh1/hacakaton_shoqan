"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Insights = {
  timingImprovements: string[];
  safetyNotes: string[];
  suggestions: string[];
  optimalSchedule?: { name: string; suggestedTime: string; reason: string }[];
  spacingRules?: string[];
  source?: "claude" | "built-in";
};

const sectionConfig = [
  { key: "timing" as const, title: "Timing improvements", icon: "⏰", color: "from-amber-400 to-orange-500" },
  { key: "safety" as const, title: "Safety & interactions", icon: "⚠️", color: "from-rose-400 to-rose-500" },
  { key: "suggestions" as const, title: "Suggestions", icon: "✨", color: "from-indigo-400 to-violet-500" },
];

export default function InsightsPage() {
  const [data, setData] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<"timing" | "safety" | "suggestions" | null>("timing");

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/ai-plan");
      const json = await r.json();
      setData(json);
      setExpanded("timing");
    } catch {
      setData({
        timingImprovements: [],
        safetyNotes: [],
        suggestions: ["Could not load insights. Try refreshing the page."],
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
            className="w-14 h-14 rounded-full border-2 border-indigo-200 border-t-indigo-500"
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-indigo-500/10 shimmer"
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 font-medium"
        >
          Analyzing your routine and supplements...
        </motion.p>
      </div>
    );
  }

  const sections = sectionConfig.map((s) => ({
    ...s,
    items: data?.[s.key === "timing" ? "timingImprovements" : s.key === "safety" ? "safetyNotes" : "suggestions"] ?? [],
  }));

  const hasAny =
    sections.some((s) => s.items.length > 0) ||
    (data?.optimalSchedule?.length ?? 0) > 0 ||
    (data?.spacingRules?.length ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="px-2 py-6 md:px-0"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">
            AI Insights
          </h1>
          <p className="text-slate-500 text-sm">
            Personalized tips based on your routine and supplements
          </p>
        </div>
        <motion.button
          type="button"
          onClick={() => fetchInsights()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="self-start px-4 py-2.5 rounded-xl bg-indigo-100 text-indigo-700 font-semibold text-sm hover:bg-indigo-200 transition-colors flex items-center gap-2"
        >
          <span>🔄</span> Refresh tips
        </motion.button>
      </div>

      {data?.source === "claude" && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-emerald-600 mb-4 px-1 font-medium"
        >
          ✓ Powered by Claude — personalized recommendations for your routine
        </motion.p>
      )}
      {data?.source === "built-in" && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-slate-500 mb-4 px-1"
        >
          Tips are based on your supplements and routine. Add ANTHROPIC_API_KEY in .env for Claude AI suggestions.
        </motion.p>
      )}

      {/* Precision scheduling — optimal times */}
      {data?.optimalSchedule && data.optimalSchedule.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border-2 border-slate-200/80 bg-white overflow-hidden shadow-card"
        >
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-xl">
              ⏱️
            </span>
            <div>
              <h2 className="font-bold text-slate-900">Precision schedule</h2>
              <p className="text-xs text-slate-500">Optimal timing by absorption & routine</p>
            </div>
          </div>
          <ul className="divide-y divide-slate-100">
            {data.optimalSchedule.map((slot, i) => (
              <motion.li
                key={`${slot.name}-${slot.suggestedTime}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50/80"
              >
                <div>
                  <p className="font-semibold text-slate-900">{slot.name}</p>
                  <p className="text-sm text-slate-500">{slot.reason}</p>
                </div>
                <span className="text-lg font-bold text-indigo-600 tabular-nums">{slot.suggestedTime}</span>
              </motion.li>
            ))}
          </ul>
        </motion.section>
      )}

      {/* Safety-first spacing rules */}
      {data?.spacingRules && data.spacingRules.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border-2 border-rose-200/80 bg-white overflow-hidden shadow-card"
        >
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-xl">
              🛡️
            </span>
            <div>
              <h2 className="font-bold text-slate-900">Safety-first spacing</h2>
              <p className="text-xs text-slate-500">Take these apart for best absorption</p>
            </div>
          </div>
          <ul className="p-4 space-y-2">
            {data.spacingRules.map((rule, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="text-sm text-slate-700 pl-4 border-l-2 border-rose-300 font-medium"
              >
                {rule}
              </motion.li>
            ))}
          </ul>
        </motion.section>
      )}

      {!hasAny ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center"
        >
          <p className="text-slate-600 font-medium mb-2">No data for tips yet</p>
          <p className="text-slate-500 text-sm mb-4">Add supplements in the <strong>Add</strong> tab and set your goals in onboarding — timing and safety tips will show here.</p>
          <Link href="/add" className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors">
            Add supplement
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4">
          <AnimatePresence>
            {sections.map((section, i) => (
              <motion.div
                key={section.key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.06, type: "spring", stiffness: 300, damping: 28 }}
                className="rounded-2xl border-2 border-slate-200/80 bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-shadow"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === section.key ? null : section.key)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center text-xl shadow-lg`}>
                      {section.icon}
                    </span>
                    <div className="text-left">
                      <span className="font-bold text-slate-900 block">{section.title}</span>
                      {section.items.length > 0 && (
                        <span className="text-xs text-slate-500">{section.items.length} tip{section.items.length !== 1 ? "s" : ""}</span>
                      )}
                    </div>
                  </div>
                  <motion.span
                    animate={{ rotate: expanded === section.key ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    className="text-slate-400 text-sm shrink-0"
                  >
                    ▼
                  </motion.span>
                </button>
                <AnimatePresence>
                  {expanded === section.key && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 350, damping: 32 }}
                      className="border-t border-slate-100 overflow-hidden"
                    >
                      <ul className="p-4 pt-2 space-y-3">
                        {section.items.length ? (
                          section.items.map((item, j) => (
                            <motion.li
                              key={j}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.03 + j * 0.04 }}
                              className="text-sm text-slate-600 pl-4 border-l-2 border-indigo-200 font-medium"
                            >
                              {item}
                            </motion.li>
                          ))
                        ) : (
                          <li className="text-sm text-slate-500 italic">No tips in this category</li>
                        )}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
