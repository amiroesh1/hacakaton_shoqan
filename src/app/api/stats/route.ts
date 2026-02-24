import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getDosesPerDay(frequency: string): number {
  if (frequency === "twice_daily") return 2;
  if (frequency === "weekly") return 1 / 7;
  return 1;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  if (monthStart > now) {
    monthStart.setMonth(monthStart.getMonth() - 1);
  }

  const [supplements, logsThisWeek, logsLastMonth] = await Promise.all([
    prisma.supplement.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true, quantity: true, frequency: true },
    }),
    prisma.supplementLog.findMany({
      where: {
        userId: session.user.id,
        takenAt: { gte: weekStart },
        status: "taken",
      },
      select: { supplementId: true, takenAt: true },
    }),
    prisma.supplementLog.findMany({
      where: {
        userId: session.user.id,
        takenAt: { gte: monthStart },
        status: "taken",
      },
      select: { takenAt: true },
    }),
  ]);

  const totalExpectedThisWeek = supplements.reduce(
    (sum, s) => sum + getDosesPerDay(s.frequency) * 7,
    0
  );
  const totalTakenThisWeek = logsThisWeek.length;
  const adherenceThisWeek =
    totalExpectedThisWeek > 0
      ? Math.round((totalTakenThisWeek / totalExpectedThisWeek) * 100)
      : 0;

  const byDayOfWeek = [0, 0, 0, 0, 0, 0, 0];
  for (const log of logsLastMonth) {
    const d = new Date(log.takenAt).getDay();
    byDayOfWeek[d]++;
  }
  const maxIdx = byDayOfWeek.indexOf(Math.max(...byDayOfWeek));
  const mostConsistentDay = DAYS[maxIdx];

  const runningLow = supplements
    .map((s) => {
      const dosesPerDay = getDosesPerDay(s.frequency);
      const daysLeft = dosesPerDay > 0 ? Math.floor(s.quantity / dosesPerDay) : 0;
      return { id: s.id, name: s.name, daysLeft, quantity: s.quantity };
    })
    .filter((s) => s.daysLeft < 7 && s.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  return NextResponse.json({
    adherenceThisWeek,
    totalTakenThisWeek,
    totalExpectedThisWeek: Math.round(totalExpectedThisWeek),
    mostConsistentDay,
    runningLow,
  });
}
