import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireParent, getSettings } from "@/lib/api-helpers";
import { todayString } from "@/lib/utils";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { error } = await requireParent();
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  if (body.status !== "approved" && body.status !== "denied") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const existing = await prisma.depositRequest.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (existing.status !== "pending") {
    return NextResponse.json({ error: "Request already resolved" }, { status: 409 });
  }

  const settings = await getSettings();
  const date = todayString(settings.timezone);
  const note = `Requested: ${existing.reason}`;

  const result = await prisma.$transaction(async (tx) => {
    // Only resolve if still pending, so a double-click can't credit twice.
    const claimed = await tx.depositRequest.updateMany({
      where: { id: params.id, status: "pending" },
      data: { status: body.status, resolvedAt: new Date() },
    });
    if (claimed.count === 0) return null;

    if (body.status === "approved") {
      if (existing.kind === "cash") {
        await tx.ledgerEntry.create({
          data: { childId: existing.childId, date, kind: "deposit", amount: existing.amount, note },
        });
      } else {
        await tx.cashTransaction.create({
          data: {
            childId: existing.childId,
            date,
            kind: "adjustment",
            points: Math.round(existing.amount),
            amount: 0,
            note,
          },
        });
      }
    }
    return tx.depositRequest.findUnique({ where: { id: params.id } });
  });

  if (!result) return NextResponse.json({ error: "Request already resolved" }, { status: 409 });
  return NextResponse.json(result);
}
