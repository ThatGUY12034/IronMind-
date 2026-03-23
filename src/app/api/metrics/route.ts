import { db } from "@/lib/db";
import { bodyMetrics } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const metrics = await db
    .select()
    .from(bodyMetrics)
    .orderBy(desc(bodyMetrics.date))
    .limit(30);
  return NextResponse.json(metrics);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  await db
    .insert(bodyMetrics)
    .values(body)
    .onConflictDoUpdate({
      target: bodyMetrics.date,
      set: { weightKg: body.weightKg, bodyFatPct: body.bodyFatPct },
    });
  return NextResponse.json({ success: true });
}