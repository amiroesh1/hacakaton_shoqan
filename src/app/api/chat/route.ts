import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAnthropicApiKey, chatWithClaude } from "@/lib/anthropic";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, message: "Chat API is running. Send POST with { messages: [{ role: \"user\", content: \"...\" }] }" });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ reply: "Please sign in to use the chat.", error: "Unauthorized" }, { status: 401 });
  }

  let body: { messages?: { role: string; content: string }[]; message?: string; question?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ reply: "Invalid request body. Send JSON with messages or question." }, { status: 400 });
  }

  // Support both messages array and single question/message
  let messages: { role: string; content: string }[] = Array.isArray(body.messages) ? body.messages : [];
  const single = typeof body.question === "string" ? body.question.trim() : typeof body.message === "string" ? body.message.trim() : "";
  if (single && messages.length === 0) {
    messages = [{ role: "user", content: single }];
  }
  if (messages.length === 0) {
    return NextResponse.json({ reply: "Send a message or question in the request body (e.g. messages: [{ role: \"user\", content: \"Hello\" }] or question: \"Hello\")." }, { status: 400 });
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [supplements, profile, onboarding] = await Promise.all([
    prisma.supplement.findMany({
      where: { userId: session.user.id },
      orderBy: { scheduleTime: "asc" },
      include: {
        logs: {
          where: { takenAt: { gte: todayStart }, status: "taken" },
          orderBy: { takenAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.userProfile.findUnique({ where: { userId: session.user.id } }),
    prisma.onboarding.findUnique({ where: { userId: session.user.id } }),
  ]);

  const wakeTime = profile?.wakeTime ?? onboarding?.wakeTime ?? "07:00";
  const sleepTime = profile?.sleepTime ?? onboarding?.sleepTime ?? "22:00";
  let mealTimes: string[] = [];
  let goals: string[] = [];
  try {
    const mt = profile?.mealTimes ?? onboarding?.mealTimes;
    if (mt) mealTimes = typeof mt === "string" ? JSON.parse(mt) : mt;
    if (!Array.isArray(mealTimes)) mealTimes = [];
  } catch {
    mealTimes = [];
  }
  try {
    const g = profile?.goals ?? onboarding?.goals;
    if (g) goals = typeof g === "string" ? JSON.parse(g) : g;
    if (!Array.isArray(goals)) goals = [];
  } catch {
    goals = [];
  }

  const supplementSummary = supplements
    .slice(0, 50)
    .map((s) => {
      const takenToday = s.logs.length > 0;
      return `${s.name} (${s.dosage}, ${s.scheduleTime}, ${s.frequency}) — ${takenToday ? "taken today ✓" : "not taken yet"}`;
    });

  const context = `
You are a friendly supplement and wellness assistant. The user is using a supplement tracker app.

Current user context (use this to give personalized answers):
- Goals: ${goals.length ? goals.join(", ") : "not set"}
- Wake: ${wakeTime}, Sleep: ${sleepTime}
- Meal times: ${mealTimes.length ? mealTimes.join(", ") : "not set"}
- Supplements (${supplements.length} total):
${supplementSummary.length ? supplementSummary.map((l) => `  • ${l}`).join("\n") : "  (none yet)"}

Answer in the same language the user writes in. Be concise but helpful. You can:
- Discuss timing (when to take what, with meals, spacing)
- Remind which ones are taken/not taken today
- Give suggestions when they add new vitamins
- Explain interactions or safety (recommend asking a doctor for medical advice)
- Encourage consistency and good habits
`.trim().slice(0, 4000);

  if (!getAnthropicApiKey()) {
    const takenCount = supplements.filter((s) => s.logs.length > 0).length;
    const reply =
      supplements.length === 0
        ? "Add ANTHROPIC_API_KEY in .env for AI chat. Add your first supplement in the Add tab."
        : `You have ${supplements.length} supplement(s); ${takenCount} taken today. Add ANTHROPIC_API_KEY in .env for chat.`;
    return NextResponse.json({ reply });
  }

  const recent = messages
    .filter((m) => m.role && typeof m.content === "string" && m.content.trim().length > 0)
    .slice(-10)
    .map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: String(m.content).trim(),
    }));

  if (recent.length === 0) {
    return NextResponse.json({ reply: "Send at least one non-empty message." }, { status: 400 });
  }

  const lastUserMessage = recent.filter((m) => m.role === "user").pop()?.content?.toLowerCase() ?? "";
  const looksLikeWhatDoITake =
    /что я пью|what do i take|мои добавки|my supplements|что принимаю|список добавок|list of supplements|какие витамины/i.test(lastUserMessage);

  const getReply = async (): Promise<string> => {
    try {
      const out = await chatWithClaude({
        system: context,
        messages: recent,
        maxTokens: 512,
      });
      if (out && out.length > 0) return out;
    } catch (e) {
      const msg = (e as Error)?.message ?? String(e);
      console.error("Claude chat error:", msg);

      const isCreditError = /credit|balance|billing|upgrade|purchase credits/i.test(msg);
      if (isCreditError) {
        const billingNote =
          "Right now Claude API is unavailable (low credit balance at Anthropic). " +
          "Add credits at https://console.anthropic.com — Plans & Billing.";
        if (looksLikeWhatDoITake && supplementSummary.length > 0) {
          return (
            "Based on your tracker, you take:\n\n" +
            supplementSummary.map((s) => "• " + s).join("\n") +
            "\n\n---\n" +
            billingNote
          );
        }
        return billingNote;
      }

      const lastQ = recent.filter((m) => m.role === "user").pop()?.content ?? "";
      return (
        "Claude didn't respond. " +
        msg +
        " Check ANTHROPIC_API_KEY in .env and restart. You asked: \"" +
        (lastQ.slice(0, 60) + (lastQ.length > 60 ? "…" : "")) +
        "\""
      );
    }
    return "Claude returned an empty reply. Try again or check ANTHROPIC_API_KEY in .env.";
  };

  try {
    const reply = await getReply();
    return NextResponse.json({ reply });
  } catch (e) {
    const err = e as Error & { status?: number };
    console.error("Chat API error:", err?.message ?? e, err?.status);
    const reply =
      err?.message?.toLowerCase().includes("api key") || err?.status === 401
        ? "API key invalid or missing. Check ANTHROPIC_API_KEY in .env."
        : err?.status === 429
          ? "Rate limit reached. Wait a minute and try again."
          : `Error: ${err?.message ?? "unknown"}. Try again.`;
    return NextResponse.json({ reply }, { status: 200 });
  }
}
