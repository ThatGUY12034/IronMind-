import { db } from "@/lib/db";
import { nutritionEntries } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];

  const entries = await db
    .select()
    .from(nutritionEntries)
    .where(eq(nutritionEntries.date, date));

  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  await db.insert(nutritionEntries).values(body);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.delete(nutritionEntries).where(eq(nutritionEntries.id, Number(id)));
  return NextResponse.json({ success: true });
}