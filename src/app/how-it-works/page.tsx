"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  {
    icon: "⏱️",
    title: "Precision Scheduling",
    text: "AI calculates optimal timing based on absorption windows, meal timing, and supplement interactions. Morning, afternoon, evening—every dose scheduled to the minute.",
    gradient: "from-indigo-500 to-violet-600",
  },
  {
    icon: "🔔",
    title: "Smart Reminders That Work",
    text: "Context-aware notifications that adapt to your routine. Miss a dose? We'll reschedule automatically without compromising safety or effectiveness.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: "📦",
    title: "Automatic Reordering",
    text: "Our system tracks your usage and predicts when you'll run low. One click to reorder—or set it to auto-replenish. Never break your routine again.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: "🛡️",
    title: "Safety-First Timing",
    text: "AI monitors spacing between supplements to prevent interactions. If you're taking magnesium and calcium, we ensure proper separation for optimal absorption.",
    gradient: "from-rose-500 to-pink-500",
  },
  {
    icon: "📈",
    title: "Progress Intelligence",
    text: "See exactly when you're most consistent, which supplements you're running low on, and how your routine is improving over time.",
    gradient: "from-violet-500 to-purple-600",
  },
];

const steps = [
  {
    step: 1,
    title: "AI Builds Your Schedule",
    text: "Take a 3-minute assessment. Our AI creates your personalized timing plan based on your goals, current supplements, and daily routine.",
    icon: "✨",
  },
  {
    step: 2,
    title: "Get Reminded at the Perfect Time",
    text: "Smart notifications arrive when you're most likely to take them—after breakfast, before bed, or whenever works for your life.",
    icon: "⏰",
  },
  {
    step: 3,
    title: "Log with One Tap",
    text: "Took your dose? One tap. Forgot? We'll reschedule safely. Your entire history tracked automatically.",
    icon: "✓",
  },
  {
    step: 4,
    title: "Never Run Out",
    text: "We monitor your inventory in real-time. Get alerts when supplies run low, with one-click reordering from your preferred brands.",
    icon: "📦",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="site-container py-4 flex items-center justify-between">
          <Link href="/auth" className="flex items-center gap-2 font-bold text-slate-800 text-lg">
            <span className="text-2xl">💊</span>
            Supplement Tracker
          </Link>
          <Link
            href="/auth"
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="site-container py-12 md:py-16">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            How it works
          </h1>
          <p className="text-xl text-slate-600">
            AI-powered scheduling, smart reminders, and safety-first timing—so you never miss a dose or break your routine.
          </p>
        </motion.section>

        {/* 4 steps */}
        <section className="mb-20">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Your journey in 4 steps</h2>
          <div className="space-y-8 md:space-y-10">
            {steps.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4 }}
                className="flex flex-col md:flex-row gap-6 items-start md:items-center"
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-2xl text-white font-bold shadow-lg shadow-indigo-500/30">
                  {item.step}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 5 features */}
        <section className="mb-20">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Why Supplement Tracker</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card hover:shadow-card-hover transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-2xl mb-4`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{f.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center py-12 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white px-6"
        >
          <h2 className="text-2xl font-bold mb-2">Ready to optimize your routine?</h2>
          <p className="text-white/90 mb-6 max-w-md mx-auto">Join and get your personalized schedule in minutes.</p>
          <Link
            href="/auth"
            className="inline-block px-8 py-3.5 rounded-xl bg-white text-indigo-600 font-bold shadow-lg hover:bg-slate-50 transition-colors"
          >
            Get started free
          </Link>
        </motion.section>
      </main>
    </div>
  );
}
