import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getGeminiApiKey, chatWithGemini } from "@/lib/gemini";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { messages?: { role: string; content: string }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];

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

  if (!getGeminiApiKey()) {
    let reply = "I don't have AI chat enabled right now (add GEMINI_API_KEY in .env). ";
    if (supplements.length === 0) {
      reply += "Add your first supplement in the Add tab, then come back for tips.";
    } else {
      const takenCount = supplements.filter((s) => s.logs.length > 0).length;
      reply += `You have ${supplements.length} supplement(s); ${takenCount} taken today. Ask about timing or check the Insights tab for suggestions.`;
    }
    return NextResponse.json({ reply });
  }

  try {
    const recent = messages
      .filter((m) => m.role && m.content)
      .slice(-10)
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    const reply = await chatWithGemini({
      systemInstruction: context,
      messages: recent,
      temperature: 0.6,
      maxOutputTokens: 384,
    });

    return NextResponse.json({ reply: reply || "I couldn't generate a reply. Try rephrasing." });
  } catch (e) {
    const err = e as Error & { status?: number };
    console.error("Chat API error:", err?.message ?? e, err?.status);

    let reply: string;
    if (err?.status === 401 || err?.message?.toLowerCase().includes("api key")) {
      reply = "Gemini API key is invalid or expired. Check GEMINI_API_KEY in your .env file and try again.";
    } else if (err?.status === 429 || err?.message?.toLowerCase().includes("quota") || err?.message?.toLowerCase().includes("rate")) {
      reply = "Rate limit reached (free tier is ~15 requests/min). Wait about a minute and try again, or check your quota at aistudio.google.com.";
    } else if (typeof err?.status === "number" && err.status >= 500) {
      reply = "Gemini servers are busy. Please try again in a minute.";
    } else if (err?.message?.includes("context") || err?.message?.includes("length")) {
      reply = "Message too long. Try a shorter message or fewer supplements.";
    } else {
      reply = `Something went wrong: ${err?.message ?? "unknown error"}. Check your connection and GEMINI_API_KEY.`;
    }

    return NextResponse.json({ reply }, { status: 200 });
  }
}
