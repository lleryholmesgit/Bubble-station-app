import { NextRequest, NextResponse } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/db";
import type { OrderStatus } from "@/lib/types";

const allowedStatuses: OrderStatus[] = ["new", "completed"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: string };

  if (!body.status || !allowedStatuses.includes(body.status as OrderStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const order = updateOrderStatus(id, body.status as OrderStatus);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
