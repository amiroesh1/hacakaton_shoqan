"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/supplements", label: "Supplements", icon: "💊" },
  { href: "/add", label: "Add", icon: "➕" },
  { href: "/insights", label: "Insights", icon: "✨" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

const spring = { type: "spring" as const, stiffness: 400, damping: 28 };
const tapSpring = { type: "spring" as const, stiffness: 500, damping: 35 };

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="phone-frame flex flex-col">
      <main className="flex-1 app-content">{children}</main>
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[var(--phone-max)] ios-nav glass border-t border-slate-200/60 z-50">
        <div className="flex items-center justify-around h-[var(--nav-height)] px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className="relative flex flex-col items-center justify-center min-w-[60px] py-2">
                <motion.span
                  className={`text-2xl mb-1 block ${isActive ? "opacity-100" : "opacity-45"}`}
                  whileTap={{ scale: 0.82 }}
                  animate={
                    isActive
                      ? {
                          scale: [1, 1.15, 1.08],
                          y: [0, -2, 0],
                        }
                      : {}
                  }
                  transition={isActive ? { duration: 0.4, ease: "easeOut" } : tapSpring}
                >
                  {item.icon}
                </motion.span>
                <motion.span
                  className={`text-[10px] font-semibold ${isActive ? "text-indigo-600" : "text-slate-400"}`}
                  animate={isActive ? { opacity: 1 } : { opacity: 0.8 }}
                >
                  {item.label}
                </motion.span>
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-2xl bg-indigo-500/10 -z-10"
                    transition={spring}
                    style={{ scale: 1.1 }}
                  />
                )}
                {isActive && (
                  <motion.div
                    layoutId="nav-dot"
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]"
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
