import { db } from "@/lib/db";
import { exercises } from "@/lib/db/schema";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    // Fetch 200 English exercises from Wger API
    const res = await fetch("https://wger.de/api/v2/exerciseinfo/?language=2&limit=200", {
      next: { revalidate: 86400 } // Cache for 24h
    });
    
    if (!res.ok) throw new Error("Failed to fetch from Wger");
    const data = await res.json();
    
    // Map Wger response to match our local `Exercise` schema
    type WgerTranslation = { language: number; name: string };
    type WgerExercise = { id: number; translations?: WgerTranslation[]; category?: { name: string } };

    const formatted = data.results.map((ex: WgerExercise) => {
      // Find English translation (language === 2) or fallback to the first available
      const enTranslation = ex.translations?.find((t) => t.language === 2);
      const name = enTranslation?.name || ex.translations?.[0]?.name || `Wger Exercise #${ex.id}`;

      return {
        id: ex.id,
        name: name,
        muscleGroup: ex.category?.name || "Other",
        isCustom: false
      };
    });

    return NextResponse.json(formatted);
  } catch (err) {
    console.error("Wger API Error:", err);
    // Fallback to local DB if Wger is down
    const all = await db.select().from(exercises);
    return NextResponse.json(all);
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await db.insert(exercises).values({ ...body, isCustom: true }).returning();
  return NextResponse.json(result[0]);
}