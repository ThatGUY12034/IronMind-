"use client";
import { useState, useEffect, useCallback } from "react";
import Dashboard from "@/components/Dashboard";
import WorkoutLogger from "@/components/WorkoutLogger";
import NutritionLogger from "@/components/NutritionLogger";
import ProgressScreen from "@/components/ProgressScreen";
import GoalsSetup from "@/components/GoalsSetup";
import { Home, Dumbbell, UtensilsCrossed, TrendingUp, Settings, LucideIcon } from "lucide-react";

type Tab = "home" | "workout" | "nutrition" | "progress" | "goals";

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const today = new Date().toISOString().split("T")[0];

  const tabs: { id: Tab; icon: LucideIcon; label: string }[] = [
    { id: "home", icon: Home, label: "Home" },
    { id: "workout", icon: Dumbbell, label: "Workout" },
    { id: "nutrition", icon: UtensilsCrossed, label: "Food" },
    { id: "progress", icon: TrendingUp, label: "Progress" },
    { id: "goals", icon: Settings, label: "Goals" },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      <div style={{ padding: "0 0 16px 0" }}>
        {tab === "home" && <Dashboard today={today} onNavigate={(t) => setTab(t as Tab)} />}
        {tab === "workout" && <WorkoutLogger today={today} />}
        {tab === "nutrition" && <NutritionLogger today={today} />}
        {tab === "progress" && <ProgressScreen />}
        {tab === "goals" && <GoalsSetup />}
      </div>

      {/* Bottom Nav */}
      <nav style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, background: "#1a1a1a",
        borderTop: "1px solid #2a2a2a", display: "flex",
        paddingBottom: "var(--safe-bottom)",
      }}>
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              flex: 1, padding: "10px 0", border: "none", background: "none",
              color: tab === id ? "#f97316" : "#666", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            }}
          >
            <Icon size={22} />
            <span style={{ fontSize: 10 }}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}