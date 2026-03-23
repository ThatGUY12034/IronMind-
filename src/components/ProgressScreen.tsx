"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface MetricType {
  date: string;
  weightKg: number;
}

interface GoalType {
  targetDate: string;
  targetWeightKg: number;
}

export default function ProgressScreen() {
  const [metrics, setMetrics] = useState<MetricType[]>([]);
  const [goals, setGoals] = useState<GoalType | null>(null);

  useEffect(() => {
    fetch("/api/metrics").then(r => r.json()).then((d: MetricType[]) => setMetrics([...d].reverse()));
    fetch("/api/goals").then(r => r.json()).then((d: GoalType) => setGoals(d));
  }, []);

  const chartData = metrics.map(m => ({
    date: m.date.slice(5), // MM-DD
    weight: m.weightKg,
  }));

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Progress</h2>

      {goals && (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 16, border: "1px solid #2a2a2a" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <p style={{ margin: "0 0 2px", color: "#888", fontSize: 12 }}>Current</p>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 20 }}>{metrics[metrics.length - 1]?.weightKg ?? "—"} kg</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "0 0 2px", color: "#888", fontSize: 12 }}>Target by {goals.targetDate}</p>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 20, color: "#f97316" }}>{goals.targetWeightKg} kg</p>
            </div>
          </div>
        </div>
      )}

      {chartData.length > 1 ? (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: "16px 8px", border: "1px solid #2a2a2a" }}>
          <p style={{ margin: "0 0 12px 8px", fontWeight: 600 }}>Weight trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="date" tick={{ fill: "#666", fontSize: 11 }} />
              <YAxis domain={["auto", "auto"]} tick={{ fill: "#666", fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8 }}
                labelStyle={{ color: "#888" }}
                itemStyle={{ color: "#f97316" }}
              />
              <Line type="monotone" dataKey="weight" stroke="#f97316" strokeWidth={2} dot={{ fill: "#f97316", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 24, border: "1px solid #2a2a2a", textAlign: "center" }}>
          <p style={{ color: "#666" }}>Log your weight daily to see your trend chart here</p>
        </div>
      )}
    </div>
  );
}