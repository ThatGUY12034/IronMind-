"use client";
import { useEffect, useState } from "react";

interface GoalData {
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  targetWeightKg?: number;
}

interface NutritionRecord {
  calories: number;
  proteinG: number;
}

interface MetricRecord {
  weightKg: number;
}

interface Props {
  today: string;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ today, onNavigate }: Props) {
  const [goals, setGoals] = useState<GoalData | null>(null);
  const [nutrition, setNutrition] = useState<NutritionRecord[]>([]);
  const [metrics, setMetrics] = useState<MetricRecord[]>([]);

  useEffect(() => {
    fetch("/api/goals").then(r => r.json()).then(setGoals);
    fetch(`/api/nutrition/log?date=${today}`).then(r => r.json()).then(setNutrition);
    fetch("/api/metrics").then(r => r.json()).then(setMetrics);
  }, [today]);

  const totalCals = nutrition.reduce((s, n) => s + n.calories, 0);
  const totalProtein = nutrition.reduce((s, n) => s + n.proteinG, 0);
  const calGoal = goals?.dailyCalorieGoal ?? 2000;
  const proteinGoal = goals?.dailyProteinGoal ?? 150;
  const calPct = Math.min((totalCals / calGoal) * 100, 100);
  const latestWeight = metrics[0]?.weightKg;
  const targetWeight = goals?.targetWeightKg;
  const diff = latestWeight && targetWeight ? Math.abs(latestWeight - targetWeight).toFixed(1) : null;

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayDay = new Date().getDay();
  const adjustedDay = todayDay === 0 ? 6 : todayDay - 1;

  return (
    <div style={{ padding: "20px 16px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 4px" }}>IronMind 🔥</h1>
      <p style={{ color: "#888", fontSize: 13, margin: "0 0 20px" }}>
        {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
      </p>

      {diff && (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: "14px 16px", marginBottom: 14, border: "1px solid #2a2a2a" }}>
          <p style={{ margin: 0, fontSize: 13, color: "#888" }}>Goal progress</p>
          <p style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 600 }}>
            {diff}kg to go → {targetWeight}kg
          </p>
        </div>
      )}

      {/* Calorie ring card */}
      <div
        style={{ background: "#1a1a1a", borderRadius: 12, padding: "16px", marginBottom: 14, border: "1px solid #2a2a2a", cursor: "pointer" }}
        onClick={() => onNavigate("nutrition")}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontWeight: 600 }}>Calories today</span>
          <span style={{ color: "#888", fontSize: 13 }}>{Math.round(totalCals)} / {calGoal} kcal</span>
        </div>
        <div style={{ background: "#2a2a2a", borderRadius: 999, height: 10, overflow: "hidden" }}>
          <div style={{
            width: `${calPct}%`, height: "100%", borderRadius: 999,
            background: calPct > 95 ? "#ef4444" : "#f97316",
            transition: "width 0.5s ease",
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "#888" }}>
          <span>Protein: {Math.round(totalProtein)}g / {proteinGoal}g</span>
          <span>{Math.round(calGoal - totalCals)} kcal remaining</span>
        </div>
      </div>

      {/* Today's split */}
      <div
        style={{ background: "#1a1a1a", borderRadius: 12, padding: "16px", marginBottom: 14, border: "1px solid #2a2a2a", cursor: "pointer" }}
        onClick={() => onNavigate("workout")}
      >
        <p style={{ margin: "0 0 4px", color: "#888", fontSize: 13 }}>Today&apos;s workout</p>
        <p style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
          {days[adjustedDay]} session →
        </p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#f97316" }}>Tap to start logging</p>
      </div>

      {/* Quick log weight */}
      <QuickWeightLog />
    </div>
  );
}

function QuickWeightLog() {
  const [weight, setWeight] = useState("");
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!weight) return;
    await fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: new Date().toISOString().split("T")[0], weightKg: Number(weight) }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setWeight("");
  }

  return (
    <div style={{ background: "#1a1a1a", borderRadius: 12, padding: "16px", border: "1px solid #2a2a2a" }}>
      <p style={{ margin: "0 0 10px", fontWeight: 600 }}>Log today&apos;s weight</p>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="number"
          placeholder="e.g. 78.5"
          value={weight}
          onChange={e => setWeight(e.target.value)}
          style={{ flex: 1, background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, padding: "10px 12px", color: "#f0f0f0", fontSize: 16 }}
        />
        <button
          onClick={save}
          style={{ background: saved ? "#22c55e" : "#f97316", border: "none", borderRadius: 8, padding: "10px 18px", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 15 }}
        >
          {saved ? "✓" : "Save"}
        </button>
      </div>
    </div>
  );
}