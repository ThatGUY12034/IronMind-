import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/db";
import { foodCache } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function normalizeKey(input: string) {
  return input.toLowerCase().trim().replace(/\s+/g, " ");
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();

    if (!input) {
      return NextResponse.json(
        { error: "Input is required" },
        { status: 400 }
      );
    }

    const key = normalizeKey(input);

    // ✅ 1. Check cache
    const cached = await db
      .select()
      .from(foodCache)
      .where(eq(foodCache.searchKey, key))
      .limit(1);

    if (cached.length > 0) {
      return NextResponse.json({
        items: [cached[0]],
        fromCache: true,
      });
    }

    // ✅ 2. Call Gemini
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
Return ONLY valid JSON.
Do NOT include markdown, backticks, or explanation.

Input: "${input}"

Output format:
[
  {
    "foodName": "string",
    "quantityG": number,
    "calories": number,
    "proteinG": number,
    "carbsG": number,
    "fatG": number
  }
]

Rules:
- Use realistic nutrition values
- If quantity unclear, assume standard serving
- Ensure numbers are valid (no null/undefined)
`;

    const result = await model.generateContent(prompt);

    let text = result.response.text().trim();

    // ✅ Clean markdown if exists
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    // ✅ Extract JSON safely
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("Invalid AI response:", text);
      throw new Error("No valid JSON found");
    }

    let items;
    try {
      items = JSON.parse(jsonMatch[0]);
    } catch (err) {
      console.error("JSON Parse Error:", text);
      throw new Error("Invalid JSON format");
    }

    // ✅ 3. Cache results
    for (const item of items) {
      const cacheKey = normalizeKey(item.foodName);

      if (item.quantityG > 0) {
        await db
          .insert(foodCache)
          .values({
            searchKey: cacheKey,
            foodName: item.foodName,
            caloriesPer100g: (item.calories / item.quantityG) * 100,
            proteinPer100g: (item.proteinG / item.quantityG) * 100,
            carbsPer100g: (item.carbsG / item.quantityG) * 100,
            fatPer100g: (item.fatG / item.quantityG) * 100,
          })
          .onConflictDoNothing();
      }
    }

    // ✅ 4. Return response
    return NextResponse.json({
      items,
      fromCache: false,
    });
  } catch (err) {
    console.error("API Error:", err);

    return NextResponse.json(
      { error: "AI parsing failed, please add manually" },
      { status: 500 }
    );
  }
}