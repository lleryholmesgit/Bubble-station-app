import { NextResponse } from "next/server";
import { getMenuData } from "@/lib/db";

export function GET() {
  return NextResponse.json({ menu: getMenuData() });
}
