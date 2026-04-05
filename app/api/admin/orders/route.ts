import { NextRequest, NextResponse } from "next/server";
import { getOrders } from "@/lib/db";
import { isAuthorized } from "@/lib/auth";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ orders: getOrders() });
}
