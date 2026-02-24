import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supplements = await prisma.supplement.findMany({
    where: { userId: session.user.id },
    orderBy: { scheduleTime: "asc" },
    include: {
      logs: {
        where: {
          takenAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        orderBy: { takenAt: "desc" },
        take: 5,
      },
    },
  });
  return NextResponse.json(supplements);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { name, dosage, scheduleTime, quantity, frequency } = body;
    if (!name) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }
    const supplement = await prisma.supplement.create({
      data: {
        userId: session.user.id,
        name: String(name),
        dosage: dosage || "—",
        scheduleTime: scheduleTime || "08:00",
        quantity: quantity ?? 1,
        frequency: frequency || "daily",
      },
    });
    return NextResponse.json(supplement);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
