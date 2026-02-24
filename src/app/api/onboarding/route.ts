import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { goals, initialSupplements, wakeTime, mealTimes, sleepTime } = body;
    await prisma.onboarding.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        goals: JSON.stringify(goals || []),
        initialSupplements: initialSupplements ? JSON.stringify(initialSupplements) : null,
        wakeTime: wakeTime || null,
        mealTimes: mealTimes ? JSON.stringify(mealTimes) : null,
        sleepTime: sleepTime || null,
      },
      update: {
        goals: JSON.stringify(goals || []),
        initialSupplements: initialSupplements ? JSON.stringify(initialSupplements) : null,
        wakeTime: wakeTime || null,
        mealTimes: mealTimes ? JSON.stringify(mealTimes) : null,
        sleepTime: sleepTime || null,
      },
    });
    await prisma.userProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        wakeTime: wakeTime || null,
        mealTimes: mealTimes ? JSON.stringify(mealTimes) : null,
        sleepTime: sleepTime || null,
        goals: goals ? JSON.stringify(goals) : null,
      },
      update: {
        wakeTime: wakeTime || null,
        mealTimes: mealTimes ? JSON.stringify(mealTimes) : null,
        sleepTime: sleepTime || null,
        goals: goals ? JSON.stringify(goals) : null,
      },
    });
    if (Array.isArray(initialSupplements) && initialSupplements.length > 0) {
      for (const name of initialSupplements) {
        await prisma.supplement.create({
          data: {
            userId: session.user.id,
            name,
            dosage: "—",
            scheduleTime: "08:00",
            quantity: 1,
            frequency: "daily",
          },
        });
      }
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
