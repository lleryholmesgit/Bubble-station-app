import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/db";
import { createOrderSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = createOrderSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order payload", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const order = createOrder(parsed.data);
  return NextResponse.json({ order }, { status: 201 });
}
