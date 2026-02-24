import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    const body = await req.json();
    const supplement = await prisma.supplement.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!supplement) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const updated = await prisma.supplement.update({
      where: { id },
      data: {
        ...(body.name != null && { name: body.name }),
        ...(body.dosage != null && { dosage: body.dosage }),
        ...(body.scheduleTime != null && { scheduleTime: body.scheduleTime }),
        ...(body.quantity != null && { quantity: body.quantity }),
        ...(body.frequency != null && { frequency: body.frequency }),
      },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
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
  await prisma.supplement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
