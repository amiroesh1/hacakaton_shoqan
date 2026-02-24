"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        const res = await signIn("credentials", { email, password, redirect: false });
        if (res?.error) {
          setError("Invalid email or password");
          setLoading(false);
          return;
        }
        router.push(callbackUrl);
        router.refresh();
      } else {
        const reg = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name: name || undefined }),
        });
        if (!reg.ok) {
          const data = await reg.json().catch(() => ({}));
          setError(data.error || "Registration failed");
          setLoading(false);
          return;
        }
        const signInRes = await signIn("credentials", { email, password, redirect: false });
        if (signInRes?.ok) {
          router.push("/onboarding");
          router.refresh();
        } else {
          router.push("/auth");
        }
      }
    } catch {
      setError("Something went wrong");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background orbs + geometric shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-[32rem] h-[32rem] rounded-full bg-indigo-400/25 blur-3xl -top-40 -left-40"
          animate={{ x: [0, 40, 0], y: [0, 30, 0], scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-80 h-80 rounded-full bg-violet-400/20 blur-3xl top-1/2 -right-20"
          animate={{ x: [0, -30, 0], y: [0, -40, 0], scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 14, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-64 h-64 rounded-full bg-cyan-400/15 blur-2xl bottom-20 left-1/4"
          animate={{ x: [0, 20, 0], scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />
        {/* Geometric: soft circles */}
        <div className="absolute top-20 right-[15%] w-32 h-32 rounded-full border border-indigo-300/20 animate-pulse-soft" />
        <div className="absolute bottom-32 left-[10%] w-24 h-24 rounded-full border border-violet-300/15 animate-pulse-soft" style={{ animationDelay: "1s" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/auth" className="inline-block">
            <motion.span
              className="text-5xl md:text-6xl block drop-shadow-lg"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              whileHover={{ scale: 1.05 }}
            >
              💊
            </motion.span>
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent mt-4 tracking-tight">
            Supplement Tracker
          </h1>
          <p className="text-slate-600 mt-2 font-semibold">
            Your daily wellness companion
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/80"
          style={{
            boxShadow: "0 25px 50px -12px rgba(99, 102, 241, 0.25), 0 0 0 1px rgba(255,255,255,0.9) inset",
            background: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)",
          }}
        >
          {/* Gradient top strip */}
          <div
            className="h-2 w-full"
            style={{ background: "linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa)" }}
          />
          <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.form
              key={isLogin ? "login" : "signup"}
              initial={{ opacity: 0, x: isLogin ? -24 : 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 24 : -24 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
                    placeholder="Your name"
                  />
                </motion.div>
              )}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none transition"
                  placeholder="••••••••"
                />
              </div>
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-sm text-rose-500 text-center font-medium"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-bold shadow-xl shadow-indigo-500/40 hover:shadow-indigo-500/50 disabled:opacity-70 transition-all text-base"
              >
                {loading ? "..." : isLogin ? "Sign in" : "Create account"}
              </motion.button>
            </motion.form>
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            className="mt-6 w-full text-center text-indigo-600 font-bold text-sm hover:text-violet-600 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </motion.button>
        </div>
        </motion.div>

        {/* How it works teaser */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 w-full max-w-lg mx-auto"
        >
          <p className="text-center text-slate-600 text-sm font-medium mb-4">
            Precision scheduling · Smart reminders · Safety-first timing
          </p>
          <Link
            href="/how-it-works"
            className="block text-center py-3 px-4 rounded-2xl border-2 border-slate-200 text-slate-700 font-semibold text-sm hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 transition-colors"
          >
            See how it works →
          </Link>
        </motion.section>
      </motion.div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-10 h-10 rounded-full border-2 border-indigo-200 border-t-indigo-500"
          />
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  );
}
