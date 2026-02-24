import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const supplement = await prisma.supplement.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!supplement) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const scheduledFor = body.scheduledFor ? new Date(body.scheduledFor) : null;
    const log = await prisma.supplementLog.create({
      data: {
        supplementId: id,
        userId: session.user.id,
        status: "taken",
        scheduledFor,
      },
    });
    // Decrement remaining quantity when user marks as taken (track usage for reorder)
    if (supplement.quantity > 0) {
      await prisma.supplement.update({
        where: { id },
        data: { quantity: Math.max(0, supplement.quantity - 1) },
      });
    }
    return NextResponse.json(log);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
