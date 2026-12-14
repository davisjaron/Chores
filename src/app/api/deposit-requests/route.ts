import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-helpers";

const MAX_CASH = 10000;
const MAX_POINTS = 100000;
const MAX_REASON = 500;
const MAX_PENDING_PER_CHILD = 25;

export async function GET(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const childId = searchParams.get("childId");
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (session!.user.role === "kid") {
    where.childId = session!.user.childId;
  } else if (childId) {
    where.childId = childId;
  }
  if (status) where.status = status;

  const requests = await prisma.depositRequest.findMany({
    where,
    include: { child: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json(
    requests.map((r) => ({ ...r, child: { id: r.child.id, name: r.child.name, color: r.child.color } }))
  );
}

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  if (session!.user.role !== "kid" || !session!.user.childId) {
    return NextResponse.json({ error: "Only kids can request deposits" }, { status: 403 });
  }
  const childId = session!.user.childId;

  const body = await request.json().catch(() => ({}));
  const kind = body.kind;
  const amount = Number(body.amount);
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";

  if (kind !== "cash" && kind !== "points") {
    return NextResponse.json({ error: "Choose cash or points" }, { status: 400 });
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
  }
  if (kind === "points" && (!Number.isInteger(amount) || amount > MAX_POINTS)) {
    return NextResponse.json({ error: "Points must be a whole number" }, { status: 400 });
  }
  if (kind === "cash" && amount > MAX_CASH) {
    return NextResponse.json({ error: "Amount is too large" }, { status: 400 });
  }
  if (!reason) {
    return NextResponse.json({ error: "Please give a reason" }, { status: 400 });
  }
  if (reason.length > MAX_REASON) {
    return NextResponse.json({ error: "Reason is too long" }, { status: 400 });
  }

  const pending = await prisma.depositRequest.count({ where: { childId, status: "pending" } });
  if (pending >= MAX_PENDING_PER_CHILD) {
    return NextResponse.json({ error: "Too many pending requests" }, { status: 429 });
  }

  const created = await prisma.depositRequest.create({
    data: {
      childId,
      kind,
      amount: kind === "cash" ? Math.round(amount * 100) / 100 : amount,
      reason,
    },
  });

  return NextResponse.json(created);
}
