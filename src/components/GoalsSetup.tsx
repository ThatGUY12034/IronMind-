"use client";
import { useEffect, useState } from "react";

interface GoalsResult {
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
}

export default function GoalsSetup() {
  const [form, setForm] = useState({
    currentWeightKg: "",
    targetWeightKg: "",
    targetDate: "",
    activityLevel: "moderate",
    dailyStepGoal: "8000",
  });
  const [result, setResult] = useState<GoalsResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/goals").then(r => r.json()).then(g => {
      if (g) setForm({
        currentWeightKg: g.currentWeightKg,
        targetWeightKg: g.targetWeightKg,
        targetDate: g.targetDate,
        activityLevel: g.activityLevel,
        dailyStepGoal: g.dailyStepGoal ?? "8000",
      });
    });
  }, []);

  async function save() {
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        currentWeightKg: Number(form.currentWeightKg),
        targetWeightKg: Number(form.targetWeightKg),
        dailyStepGoal: Number(form.dailyStepGoal),
      }),
    });
    const data = await res.json();
    setResult(data);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const inputStyle = {
    width: "100%", background: "#2a2a2a", border: "1px solid #3a3a3a",
    borderRadius: 8, padding: "12px", color: "#f0f0f0", fontSize: 16,
    boxSizing: "border-box" as const,
  };

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Goals & Profile</h2>
      <p style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>Used to calculate your calorie target</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label style={{ fontSize: 13, color: "#888", marginBottom: 6, display: "block" }}>Current weight (kg)</label>
          <input type="number" value={form.currentWeightKg} onChange={e => setForm(f => ({ ...f, currentWeightKg: e.target.value }))} style={inputStyle} placeholder="e.g. 82" />
        </div>
        <div>
          <label style={{ fontSize: 13, color: "#888", marginBottom: 6, display: "block" }}>Target weight (kg)</label>
          <input type="number" value={form.targetWeightKg} onChange={e => setForm(f => ({ ...f, targetWeightKg: e.target.value }))} style={inputStyle} placeholder="e.g. 75" />
        </div>
        <div>
          <label style={{ fontSize: 13, color: "#888", marginBottom: 6, display: "block" }}>Target date</label>
          <input type="date" value={form.targetDate} onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} style={inputStyle} />
        </div>
        <div>
          <label style={{ fontSize: 13, color: "#888", marginBottom: 6, display: "block" }}>Activity level</label>
          <select value={form.activityLevel} onChange={e => setForm(f => ({ ...f, activityLevel: e.target.value }))} style={{ ...inputStyle, appearance: "none" }}>
            <option value="sedentary">Sedentary (desk job, no exercise)</option>
            <option value="light">Light (1-3x/week)</option>
            <option value="moderate">Moderate (3-5x/week)</option>
            <option value="active">Active (6-7x/week)</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 13, color: "#888", marginBottom: 6, display: "block" }}>Daily step goal</label>
          <input type="number" value={form.dailyStepGoal} onChange={e => setForm(f => ({ ...f, dailyStepGoal: e.target.value }))} style={inputStyle} placeholder="8000" />
        </div>

        <button
          onClick={save}
          style={{ background: saved ? "#22c55e" : "#f97316", border: "none", borderRadius: 10, padding: "14px", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer", marginTop: 4 }}
        >
          {saved ? "✓ Saved!" : "Save Goals"}
        </button>
      </div>

      {result && (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginTop: 20, border: "1px solid #22c55e" }}>
          <p style={{ margin: "0 0 8px", fontWeight: 600, color: "#22c55e" }}>Your targets calculated:</p>
          <p style={{ margin: "4px 0", fontSize: 15 }}>Daily calories: <strong>{result.dailyCalorieGoal} kcal</strong></p>
          <p style={{ margin: "4px 0", fontSize: 15 }}>Daily protein: <strong>{result.dailyProteinGoal}g</strong></p>
          <p style={{ margin: "8px 0 0", fontSize: 12, color: "#888" }}>Based on 500 kcal/day deficit → ~0.5kg/week loss</p>
        </div>
      )}
    </div>
  );
}