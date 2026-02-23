"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";

const spring = { type: "spring" as const, stiffness: 400, damping: 28 };

export default function SettingsPage() {
  const router = useRouter();

  async function resetData() {
    if (!confirm("Delete all your supplements and logs? This cannot be undone.")) return;
    try {
      const res = await fetch("/api/settings/reset", { method: "POST" });
      if (res.ok) {
        router.refresh();
        router.push("/");
      }
    } catch {
      alert("Failed to reset");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="px-2 py-6 md:px-0 max-w-2xl"
    >
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Settings</h1>
      <p className="text-slate-500 text-sm mb-6">Manage your account and preferences</p>

      <div className="space-y-4">
        {/* Account */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, ...spring }}
          className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 hover:shadow-card-hover transition-shadow"
        >
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-lg">
              👤
            </span>
            <div>
              <h2 className="font-bold text-slate-900 mb-1">Account</h2>
              <p className="text-sm text-slate-500 mb-3">Your profile and email. Edit screen can be added in a future update.</p>
            </div>
          </div>
        </motion.section>

        {/* Notifications */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, ...spring }}
          className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 hover:shadow-card-hover transition-shadow"
        >
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-lg">
              🔔
            </span>
            <div>
              <h2 className="font-bold text-slate-900 mb-1">Notifications</h2>
              <p className="text-sm text-slate-500 mb-3">Reminders are shown in the app. Push notifications can be enabled in a future version.</p>
              <p className="text-xs text-slate-400">Keep the app open or check the dashboard to see overdue supplements.</p>
            </div>
          </div>
        </motion.section>

        {/* AI Insights */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, ...spring }}
          className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 hover:shadow-card-hover transition-shadow"
        >
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-lg">
              ✨
            </span>
            <div>
              <h2 className="font-bold text-slate-900 mb-1">AI Insights</h2>
              <p className="text-sm text-slate-500 mb-3">Timing tips, safety notes, and suggestions based on your routine. Uses OpenAI when API key is set.</p>
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 text-indigo-600 font-semibold text-sm hover:text-indigo-700"
              >
                Open AI Insights →
              </Link>
            </div>
          </div>
        </motion.section>

        {/* How it works */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.175, ...spring }}
          className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 hover:shadow-card-hover transition-shadow"
        >
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-lg">
              📖
            </span>
            <div>
              <h2 className="font-bold text-slate-900 mb-1">How it works</h2>
              <p className="text-sm text-slate-500 mb-3">Precision scheduling, smart reminders, safety-first timing, and progress intelligence—see the full story.</p>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 text-indigo-600 font-semibold text-sm hover:text-indigo-700"
              >
                Read how it works →
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Data */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, ...spring }}
          className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 hover:shadow-card-hover transition-shadow"
        >
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-lg">
              🗑️
            </span>
            <div>
              <h2 className="font-bold text-slate-900 mb-1">Data</h2>
              <p className="text-sm text-slate-500 mb-3">Remove all your supplements and logs. Your account will stay; only supplement data is deleted.</p>
              <p className="text-xs text-rose-600 font-medium mb-2">This action cannot be undone.</p>
              <motion.button
                type="button"
                onClick={resetData}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 font-semibold text-sm hover:bg-rose-100 transition-colors border border-rose-200"
              >
                Reset all data
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Sign out */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, ...spring }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => signOut({ callbackUrl: "/auth" })}
          className="w-full py-4 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 hover:border-slate-300 transition-colors flex items-center justify-center gap-2"
        >
          <span>Sign out</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
