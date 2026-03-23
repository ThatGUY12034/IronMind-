import { db } from "@/lib/db";
import { userGoals, bodyMetrics } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const goals = await db.select().from(userGoals).limit(1);
  return NextResponse.json(goals[0] ?? null);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  // Calculate TDEE and calorie goal
  const { currentWeightKg, targetWeightKg, activityLevel } = body;

  const activityMultiplier: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };

  // Basic BMR (Mifflin-St Jeor, assuming average)
  const bmr = 10 * currentWeightKg + 6.25 * 170 - 5 * 25 + 5;
  const tdee = Math.round(bmr * (activityMultiplier[activityLevel] ?? 1.55));
  const dailyCalorieGoal = tdee - 500; // 0.5kg/week deficit
  const dailyProteinGoal = Math.round(currentWeightKg * 2.2); // 2.2g per kg

  const existing = await db.select().from(userGoals).limit(1);
  if (existing.length > 0) {
    await db
      .update(userGoals)
      .set({ ...body, dailyCalorieGoal, dailyProteinGoal });
  } else {
    await db.insert(userGoals).values({ ...body, dailyCalorieGoal, dailyProteinGoal });
  }

  return NextResponse.json({ success: true, dailyCalorieGoal, dailyProteinGoal });
}