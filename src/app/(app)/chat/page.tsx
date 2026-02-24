"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

type Message = { role: "user" | "assistant"; content: string };

function ChatContent() {
  const searchParams = useSearchParams();
  const newSupplement = searchParams.get("new");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [contextSummary, setContextSummary] = useState<{ total: number; taken: number } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    fetch("/api/supplements")
      .then((r) => r.json())
      .then((list: { logs?: { takenAt: string }[] }[]) => {
        const total = list.length;
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const taken = list.filter((s) =>
          (s.logs ?? []).some((l) => new Date(l.takenAt) >= todayStart)
        ).length;
        setContextSummary({ total, taken });
      })
      .catch(() => setContextSummary(null));
  }, [messages]);

  const send = useCallback(
    async (text?: string) => {
      const toSend = (text ?? input).trim();
      if (!toSend || loading) return;

      const userMessage: Message = { role: "user", content: toSend };
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMessage].map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        const reply =
          typeof data?.reply === "string"
            ? data.reply
            : res.ok
              ? "I couldn't respond. Try again."
              : data?.error ?? "Request failed. Please try again.";
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Connection error. Please try again." },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, loading, messages]
  );

  useEffect(() => {
    if (newSupplement && messages.length === 0) {
      const prefill = `I just added ${decodeURIComponent(newSupplement)}. Can you analyze my stack and give me suggestions?`;
      setInput(prefill);
    }
  }, [newSupplement, messages.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-[calc(100vh-var(--header-height)-var(--nav-height)-4rem)] md:h-[calc(100vh-var(--header-height)-6rem)] max-h-[700px] mx-auto"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Chat</h1>
          <p className="text-slate-500 text-sm">Discuss your supplements, timing & suggestions</p>
          <p className="text-xs text-slate-400 mt-0.5">Powered by Claude — wait a minute if you see rate limit.</p>
        </div>
        <Link
          href="/insights"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Insights →
        </Link>
      </div>

      {contextSummary !== null && contextSummary.total > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-2 text-sm text-indigo-800"
        >
          <span className="font-medium">Today:</span> {contextSummary.taken} of {contextSummary.total} supplements
          taken — I have full context of your stack.
        </motion.div>
      )}

      <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-card min-h-[200px]">
        {messages.length === 0 && (
          <div className="p-6 text-center text-slate-500">
            <p className="text-4xl mb-2">💬</p>
            <p className="font-medium">Ask me anything about your supplements</p>
            <p className="text-sm mt-1">Timing, interactions, or &quot;I just added X — what do you think?&quot;</p>
          </div>
        )}
        <ul className="p-4 space-y-4">
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.role === "assistant" && (
                    <span className="text-xs font-semibold text-indigo-600 block mb-1">AI</span>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
          {loading && (
            <motion.li
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="rounded-2xl px-4 py-3 bg-slate-100 text-slate-500 text-sm">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            </motion.li>
          )}
        </ul>
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about timing, new vitamins, suggestions..."
          className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none text-slate-900"
          disabled={loading}
        />
        <motion.button
          type="submit"
          disabled={loading || !input.trim()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </motion.button>
      </form>
    </motion.div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-10 h-10 rounded-full border-2 border-indigo-200 border-t-indigo-500"
          />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
