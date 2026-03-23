import { db } from "@/lib/db";
import { workoutLogs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

interface WorkoutSet {
  setOrder: number;
  weightKg: number;
  reps: number;
  rpe?: number;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const exerciseId = searchParams.get("exerciseId");
  const date = searchParams.get("date");

  if (exerciseId) {
    // Get last session for this exercise
    const last = await db
      .select()
      .from(workoutLogs)
      .where(eq(workoutLogs.exerciseId, Number(exerciseId)))
      .orderBy(desc(workoutLogs.date), desc(workoutLogs.setOrder))
      .limit(10);
    return NextResponse.json(last);
  }

  if (date) {
    const logs = await db
      .select()
      .from(workoutLogs)
      .where(eq(workoutLogs.date, date));
    return NextResponse.json(logs);
  }

  return NextResponse.json({ error: "Missing params" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { exerciseId, date, sets } = body as {
    exerciseId: number;
    date: string;
    sets: WorkoutSet[];
  };
  // sets = [{ setOrder, weightKg, reps, rpe }]

  const entries = sets.map((s: WorkoutSet) => ({
    exerciseId,
    date,
    setOrder: s.setOrder,
    weightKg: s.weightKg,
    reps: s.reps,
    rpe: s.rpe ?? null,
  }));

  await db.insert(workoutLogs).values(entries);
  return NextResponse.json({ success: true });
}