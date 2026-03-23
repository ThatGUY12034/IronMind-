import { db } from "@/lib/db";
import { workoutSplits, splitExercises } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const day = searchParams.get("day");

  if (day !== null) {
    const splits = await db.select().from(workoutSplits).where(eq(workoutSplits.dayOfWeek, Number(day)));
    if (splits.length === 0) return NextResponse.json(null);
    
    const splitExs = await db.select().from(splitExercises).where(eq(splitExercises.splitId, splits[0].id));
    return NextResponse.json({
      split: splits[0],
      exercises: splitExs.sort((a, b) => a.orderIndex - b.orderIndex)
    });
  }

  const allSplits = await db.select().from(workoutSplits);
  return NextResponse.json(allSplits);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, dayOfWeek, exerciseIds } = body as {
    name: string;
    dayOfWeek: number;
    exerciseIds: number[];
  };

  // Check if a split exists for this day, if so, delete old one for simplicity
  const existing = await db.select().from(workoutSplits).where(eq(workoutSplits.dayOfWeek, dayOfWeek));
  if (existing.length > 0) {
    await db.delete(splitExercises).where(eq(splitExercises.splitId, existing[0].id));
    await db.delete(workoutSplits).where(eq(workoutSplits.id, existing[0].id));
  }

  const newSplit = await db.insert(workoutSplits).values({ name, dayOfWeek }).returning();
  const splitId = newSplit[0].id;

  if (exerciseIds && exerciseIds.length > 0) {
    const entries = exerciseIds.map((exId, idx) => ({
      splitId,
      exerciseId: exId,
      orderIndex: idx,
    }));
    await db.insert(splitExercises).values(entries);
  }

  return NextResponse.json({ success: true, splitId });
}
