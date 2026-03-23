"use client";
import { useEffect, useState } from "react";
import { Trash2, Loader2 } from "lucide-react";

interface NutritionEntry {
  id: number;
  foodName: string;
  quantityG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

interface ParsedItem {
  foodName: string;
  quantityG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export default function NutritionLogger({ today }: { today: string }) {
  const [entries, setEntries] = useState<NutritionEntry[]>([]);
  const [goals, setGoals] = useState<{ dailyCalorieGoal?: number; dailyProteinGoal?: number } | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParsedItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/nutrition/log?date=${today}`).then(r => r.json()).then(setEntries);
    fetch("/api/goals").then(r => r.json()).then(setGoals);
  }, [today]);

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.proteinG,
      carbs: acc.carbs + e.carbsG,
      fat: acc.fat + e.fatG,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  async function parseFood() {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setParsed(null);
    try {
      const res = await fetch("/api/nutrition/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setParsed(data.items);
    } catch {
      setError("Failed to parse. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmAndSave() {
    if (!parsed) return;
    for (const item of parsed) {
      await fetch("/api/nutrition/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, date: today, source: "ai_parsed" }),
      });
    }
    const updated = await fetch(`/api/nutrition/log?date=${today}`).then(r => r.json());
    setEntries(updated);
    setParsed(null);
    setInput("");
  }

  async function deleteEntry(id: number) {
    await fetch(`/api/nutrition/log?id=${id}`, { method: "DELETE" });
    setEntries(e => e.filter(x => x.id !== id));
  }

  const calGoal = goals?.dailyCalorieGoal ?? 2000;
  const proteinGoal = goals?.dailyProteinGoal ?? 150;

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Nutrition</h2>
      <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>{today}</p>

      {/* Macro summary */}
      <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 16, border: "1px solid #2a2a2a" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontWeight: 600 }}>Calories</span>
          <span style={{ color: totals.calories > calGoal ? "#ef4444" : "#22c55e", fontWeight: 700 }}>
            {Math.round(totals.calories)} / {calGoal}
          </span>
        </div>
        <ProgressBar value={totals.calories} max={calGoal} color="#f97316" />

        <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
          {[
            { label: "Protein", val: totals.protein, goal: proteinGoal, color: "#3b82f6" },
            { label: "Carbs", val: totals.carbs, goal: calGoal * 0.45 / 4, color: "#8b5cf6" },
            { label: "Fat", val: totals.fat, goal: calGoal * 0.25 / 9, color: "#f59e0b" },
          ].map(m => (
            <div key={m.label} style={{ flex: 1 }}>
              <p style={{ margin: "0 0 4px", fontSize: 11, color: "#888" }}>{m.label}</p>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600 }}>{Math.round(m.val)}g</p>
              <ProgressBar value={m.val} max={m.goal} color={m.color} height={5} />
            </div>
          ))}
        </div>
      </div>

      {/* AI Input */}
      <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 16, border: "1px solid #2a2a2a" }}>
        <p style={{ margin: "0 0 10px", fontWeight: 600 }}>What did you eat?</p>
        <textarea
          placeholder="e.g. 200g chicken breast, 1 cup rice, 2 eggs scrambled"
          value={input}
          onChange={e => setInput(e.target.value)}
          rows={3}
          style={{ width: "100%", background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, padding: "10px 12px", color: "#f0f0f0", fontSize: 15, resize: "none", boxSizing: "border-box" }}
        />
        <button
          onClick={parseFood}
          disabled={loading || !input.trim()}
          style={{
            marginTop: 10, width: "100%", background: loading ? "#2a2a2a" : "#f97316",
            border: "none", borderRadius: 8, padding: "12px", color: loading ? "#888" : "#fff",
            fontWeight: 700, fontSize: 15, cursor: loading ? "default" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          {loading ? <><Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> Parsing...</> : "Parse with AI ✨"}
        </button>
        {error && <p style={{ color: "#ef4444", fontSize: 13, margin: "8px 0 0" }}>{error}</p>}
      </div>

      {/* Confirmation modal */}
      {parsed && (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 16, border: "1px solid #f97316" }}>
          <p style={{ margin: "0 0 12px", fontWeight: 600 }}>Confirm these items:</p>
          {parsed.map((item, i) => (
            <div key={i} style={{ background: "#2a2a2a", borderRadius: 8, padding: "10px 12px", marginBottom: 8 }}>
              <p style={{ margin: "0 0 2px", fontWeight: 600, fontSize: 14 }}>{item.foodName} — {item.quantityG}g</p>
              <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
                {Math.round(item.calories)} kcal · P: {Math.round(item.proteinG)}g · C: {Math.round(item.carbsG)}g · F: {Math.round(item.fatG)}g
              </p>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button onClick={() => setParsed(null)} style={{ flex: 1, background: "#2a2a2a", border: "none", borderRadius: 8, padding: 12, color: "#f0f0f0", cursor: "pointer" }}>Cancel</button>
            <button onClick={confirmAndSave} style={{ flex: 2, background: "#22c55e", border: "none", borderRadius: 8, padding: 12, color: "#fff", fontWeight: 700, cursor: "pointer" }}>✓ Save All</button>
          </div>
        </div>
      )}

      {/* Today's entries */}
      <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 10, color: "#888" }}>Today&apos;s food</h3>
      {entries.length === 0 && <p style={{ color: "#555", fontSize: 14 }}>Nothing logged yet</p>}
      {entries.map(entry => (
        <div key={entry.id} style={{
          background: "#1a1a1a", borderRadius: 10, padding: "12px 14px",
          marginBottom: 8, border: "1px solid #2a2a2a",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <p style={{ margin: "0 0 2px", fontWeight: 600, fontSize: 14 }}>{entry.foodName} — {entry.quantityG}g</p>
            <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
              {Math.round(entry.calories)} kcal · P: {Math.round(entry.proteinG)}g · C: {Math.round(entry.carbsG)}g · F: {Math.round(entry.fatG)}g
            </p>
          </div>
          <button onClick={() => deleteEntry(entry.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 8 }}>
            <Trash2 size={16} color="#ef4444" />
          </button>
        </div>
      ))}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ProgressBar({ value, max, color, height = 8 }: { value: number; max: number; color: string; height?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ background: "#2a2a2a", borderRadius: 999, height, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: color, transition: "width 0.4s ease" }} />
    </div>
  );
}