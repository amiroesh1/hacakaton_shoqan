"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/supplements", label: "Supplements", icon: "💊" },
  { href: "/add", label: "Add", icon: "➕" },
  { href: "/chat", label: "AI Chat", icon: "💬" },
  { href: "/insights", label: "Insights", icon: "✨" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

const spring = { type: "spring" as const, stiffness: 380, damping: 28 };

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Desktop header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-[var(--header-height)] glass border-b border-slate-200/80 hidden md:flex items-center shadow-sm">
        <div className="site-container flex items-center justify-between w-full">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xl shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/40 transition-shadow">
              💊
            </span>
            <span className="font-bold text-slate-800 text-lg tracking-tight group-hover:text-indigo-600 transition-colors">
              Supplement Tracker
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link key={item.href} href={item.href}>
                  <motion.span
                    className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? "text-indigo-600 bg-indigo-500/10"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="text-base">{item.icon}</span>
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="desktop-nav-pill"
                        className="absolute inset-0 rounded-xl bg-indigo-500/10 -z-10"
                        transition={spring}
                      />
                    )}
                  </motion.span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content — subtle dot grid behind content */}
      <main className="flex-1 app-content relative">
        <div className="absolute inset-0 geo-dots pointer-events-none opacity-60" aria-hidden />
        <div className="site-container py-6 md:py-8 relative">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-slate-200/80 ios-nav-mobile shadow-[0_-4px_24px_-4px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-around h-[var(--nav-height)] px-2 pb-[var(--safe-bottom)]">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center justify-center min-w-[56px] py-2"
              >
                <motion.span
                  className={`text-xl mb-0.5 block ${isActive ? "opacity-100" : "opacity-50"}`}
                  whileTap={{ scale: 0.88 }}
                  animate={
                    isActive ? { scale: [1, 1.12, 1.05], y: [0, -2, 0] } : {}
                  }
                  transition={isActive ? { duration: 0.35, ease: "easeOut" } : spring}
                >
                  {item.icon}
                </motion.span>
                <span
                  className={`text-[10px] font-semibold ${
                    isActive ? "text-indigo-600" : "text-slate-400"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-dot"
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500"
                    transition={spring}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
