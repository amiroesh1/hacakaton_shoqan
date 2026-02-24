import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { Onboarding, Supplement, UserProfile } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { getAnthropicApiKey, generateWithClaude } from "@/lib/anthropic";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type SupplementRow = { name: string; dosage: string; scheduleTime: string; frequency: string };

function buildFallbackInsights(
  supplements: SupplementRow[],
  wakeTime: string,
  sleepTime: string,
  mealTimes: string[],
  goals: string[]
): {
  timingImprovements: string[];
  safetyNotes: string[];
  suggestions: string[];
  optimalSchedule: { name: string; suggestedTime: string; reason: string }[];
  spacingRules: string[];
} {
  const timingImprovements: string[] = [];
  const safetyNotes: string[] = [];
  const suggestions: string[] = [];
  const optimalSchedule: { name: string; suggestedTime: string; reason: string }[] = [];
  const spacingRules: string[] = [];

  const nameLower = (s: SupplementRow) => s.name.toLowerCase();
  const breakfast = mealTimes[0] ?? wakeTime;
  const sleepHour = parseInt(sleepTime.slice(0, 2), 10);
  const beforeBed = `${String(sleepHour - 1).padStart(2, "0")}:00`;

  for (const s of supplements) {
    const n = nameLower(s);
    if (n.includes("vitamin d") || n.includes("d3")) {
      timingImprovements.push(`${s.name}: take in the morning or at lunch with food (fat-soluble).`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With breakfast for fat absorption" });
    } else if (n.includes("magnesium")) {
      timingImprovements.push(`${s.name}: best in the evening 1–2 hours before bed — supports sleep.`);
      optimalSchedule.push({ name: s.name, suggestedTime: beforeBed, reason: "1–2 hours before bed for sleep" });
    } else if (n.includes("iron")) {
      timingImprovements.push(`${s.name}: take on an empty stomach or with vitamin C for better absorption.`);
      optimalSchedule.push({ name: s.name, suggestedTime: "07:00", reason: "Empty stomach or with vitamin C" });
    } else if (n.includes("omega") || n.includes("dha") || n.includes("epa") || n.includes("fish oil")) {
      timingImprovements.push(`${s.name}: with a meal (breakfast or lunch) for fat absorption.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With a meal for fat absorption" });
    } else if (n.includes("b12") || n.includes("b complex") || n.includes("vitamin b")) {
      timingImprovements.push(`${s.name}: in the morning with breakfast — supports energy through the day.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "Morning with breakfast for energy" });
    } else if (n.includes("melatonin")) {
      timingImprovements.push(`${s.name}: 30–60 minutes before bed, at the same time each night.`);
      optimalSchedule.push({ name: s.name, suggestedTime: beforeBed, reason: "30–60 min before bed" });
    } else if (n.includes("probiotic")) {
      timingImprovements.push(`${s.name}: in the morning on an empty stomach or before a meal.`);
      optimalSchedule.push({ name: s.name, suggestedTime: wakeTime, reason: "Morning on empty stomach" });
    } else if (n.includes("zinc")) {
      timingImprovements.push(`${s.name}: with food (not on empty stomach); avoid taking with calcium or iron.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With food; separate from calcium/iron" });
    } else if (n.includes("vitamin c") || n.includes("ascorbic")) {
      timingImprovements.push(`${s.name}: morning or split into 2 doses; with food to reduce stomach upset.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With food to reduce upset" });
    } else if (n.includes("coq10") || n.includes("coenzyme")) {
      timingImprovements.push(`${s.name}: with a fatty meal for absorption; morning or midday is ideal.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With fatty meal" });
    } else if (n.includes("multivitamin")) {
      timingImprovements.push(`${s.name}: with breakfast — helps fat-soluble vitamins absorb.`);
      optimalSchedule.push({ name: s.name, suggestedTime: breakfast, reason: "With breakfast" });
    } else if (s.scheduleTime) {
      timingImprovements.push(`${s.name}: scheduled at ${s.scheduleTime} — try to keep a consistent routine.`);
      optimalSchedule.push({ name: s.name, suggestedTime: s.scheduleTime, reason: "Keep consistent" });
    }
  }

  if (supplements.length > 0 && timingImprovements.length === 0) {
    timingImprovements.push(`Take supplements at the same time daily (e.g. with breakfast at ${wakeTime}).`);
  }

  const hasZinc = supplements.some((s) => nameLower(s).includes("zinc"));
  const hasIron = supplements.some((s) => nameLower(s).includes("iron"));
  const hasCalcium = supplements.some((s) => nameLower(s).includes("calcium"));
  const hasMagnesium = supplements.some((s) => nameLower(s).includes("magnesium"));

  if (hasCalcium && hasIron) {
    safetyNotes.push("Calcium and iron compete for absorption — take them 2–4 hours apart.");
    spacingRules.push("Calcium & Iron: take at least 2–4 hours apart for optimal absorption.");
  }
  if (hasCalcium && hasMagnesium) {
    safetyNotes.push("Magnesium and calcium: space 2–3 hours apart for best absorption.");
    spacingRules.push("Magnesium & Calcium: separate by 2–3 hours.");
  }
  if (hasZinc && (hasCalcium || hasIron)) {
    spacingRules.push("Zinc: take 2+ hours apart from calcium or iron.");
  }
  if (hasZinc && hasCopper(supplements)) {
    safetyNotes.push("Long-term zinc without copper can lower copper levels. Consider a zinc-copper balance or separate copper.");
  }
  if (supplements.length >= 5) {
    safetyNotes.push("You take several supplements. When starting new medications, ask your doctor about interactions.");
  }
  if (safetyNotes.length === 0) {
    safetyNotes.push("Take supplements with water. Do not exceed recommended doses on the label.");
  }
  if (spacingRules.length === 0) {
    spacingRules.push("Keep a consistent time each day; space any new supplements by at least 1–2 hours if unsure.");
  }

  if (goals.includes("sleep")) {
    suggestions.push("For better sleep: magnesium and/or melatonin in the evening; avoid caffeine after 2pm.");
  }
  if (goals.includes("energy")) {
    suggestions.push("For energy: B vitamins and iron are best in the morning with breakfast.");
  }
  if (goals.includes("gym")) {
    suggestions.push("For workouts: protein and creatine (if you take it) after training; omega-3 with meals.");
  }
  if (goals.includes("focus")) {
    suggestions.push("For focus: omega-3 and vitamin D support the brain; morning intake may help concentration.");
  }
  if (mealTimes.length > 0) {
    suggestions.push(`Pair supplements with meals (e.g. breakfast ${mealTimes[0]}, lunch ${mealTimes[1] ?? "—"}) so you don’t forget.`);
  }
  suggestions.push("Track intake daily — consistency matters more than occasional high doses.");
  if (supplements.length === 0) {
    suggestions.push("Add your first supplements in the Add tab — timing tips will appear here.");
  } else {
    suggestions.push("Set reminders for the same time each day to avoid missing doses.");
  }

  return {
    timingImprovements: timingImprovements.slice(0, 5),
    safetyNotes: safetyNotes.slice(0, 4),
    suggestions: suggestions.slice(0, 5),
    optimalSchedule: optimalSchedule.slice(0, 15),
    spacingRules: spacingRules.slice(0, 5),
  };
}

function hasCopper(supplements: SupplementRow[]): boolean {
  return supplements.some((s) => s.name.toLowerCase().includes("copper"));
}

const DEFAULT_FALLBACK = buildFallbackInsights([], "07:00", "22:00", [], []);

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let supplements: Supplement[] = [];
    let profile: UserProfile | null = null;
    let onboarding: Onboarding | null = null;

    const { prisma } = await import("@/lib/prisma");
    try {
      [supplements, profile, onboarding] = await Promise.all([
        prisma.supplement.findMany({
          where: { userId: session.user.id },
          orderBy: { scheduleTime: "asc" },
        }),
        prisma.userProfile.findUnique({ where: { userId: session.user.id } }),
        prisma.onboarding.findUnique({ where: { userId: session.user.id } }),
      ]);
    } catch (dbError) {
      console.error("AI plan Prisma error", dbError);
      return NextResponse.json({ ...DEFAULT_FALLBACK, source: "built-in" }, { status: 200 });
    }

    const wakeTime = profile?.wakeTime ?? onboarding?.wakeTime ?? "07:00";
    const sleepTime = profile?.sleepTime ?? onboarding?.sleepTime ?? "22:00";
    let mealTimes: string[] = [];
    try {
      const mealTimesRaw = profile?.mealTimes ?? onboarding?.mealTimes;
      if (mealTimesRaw) {
        mealTimes = typeof mealTimesRaw === "string" ? JSON.parse(mealTimesRaw) : mealTimesRaw;
        if (!Array.isArray(mealTimes)) mealTimes = [];
      }
    } catch {
      mealTimes = [];
    }
    let goals: string[] = [];
    try {
      const goalsRaw = profile?.goals ?? onboarding?.goals;
      if (goalsRaw) {
        goals = typeof goalsRaw === "string" ? JSON.parse(goalsRaw) : goalsRaw;
        if (!Array.isArray(goals)) goals = [];
      }
    } catch {
      goals = [];
    }

    const supplementList: SupplementRow[] = supplements.map((s) => ({
      name: s.name,
      dosage: s.dosage,
      scheduleTime: s.scheduleTime,
      frequency: s.frequency,
    }));

    const fallback = buildFallbackInsights(supplementList, wakeTime, sleepTime, mealTimes, goals);

    if (!getAnthropicApiKey()) {
      return NextResponse.json({
        ...fallback,
        source: "built-in",
      });
    }

    try {
      const prompt = `You are a supplement optimization assistant. Analyze this user's routine and supplements and return ONLY valid JSON (no markdown) in this exact shape:
{
  "timingImprovements": ["array of 3–5 short tips: when to take each supplement and why"],
  "safetyNotes": ["array of 2–4 warnings about interactions or intake rules"],
  "suggestions": ["array of 3–5 general recommendations based on their goals and routine"],
  "optimalSchedule": [{"name": "Supplement name", "suggestedTime": "HH:MM", "reason": "short reason"} for each supplement],
  "spacingRules": ["e.g. Magnesium & Calcium: take 2–3 hours apart", "Iron & Calcium: 2–4 hours apart"]
}

User data:
- Goals: ${JSON.stringify(goals)}
- Wake: ${wakeTime}, Sleep: ${sleepTime}
- Meal times: ${JSON.stringify(mealTimes)}
- Supplements: ${JSON.stringify(supplementList)}

Write tips in English, briefly. For optimalSchedule use specific times (e.g. "08:00", "20:00") based on absorption, meals, and sleep.`;

      const raw = await generateWithClaude({ prompt, maxTokens: 1024 }) || "{}";
      const json = JSON.parse(raw.replace(/^```json?\s*|\s*```$/g, ""));
      const optimal = Array.isArray(json.optimalSchedule) ? json.optimalSchedule.slice(0, 15) : fallback.optimalSchedule;
      const spacing = Array.isArray(json.spacingRules) ? json.spacingRules.slice(0, 5) : fallback.spacingRules;
      return NextResponse.json({
        timingImprovements: Array.isArray(json.timingImprovements) ? json.timingImprovements.slice(0, 6) : fallback.timingImprovements,
        safetyNotes: Array.isArray(json.safetyNotes) ? json.safetyNotes.slice(0, 4) : fallback.safetyNotes,
        suggestions: Array.isArray(json.suggestions) ? json.suggestions.slice(0, 6) : fallback.suggestions,
        optimalSchedule: optimal,
        spacingRules: spacing,
        source: "claude",
      });
    } catch {
      return NextResponse.json(
        {
          ...fallback,
          source: "built-in",
        },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("AI plan route error", err);
    return NextResponse.json({ ...DEFAULT_FALLBACK, source: "built-in" }, { status: 200 });
  }
}
