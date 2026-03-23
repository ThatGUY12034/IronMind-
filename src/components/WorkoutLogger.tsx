"use client";
import { useEffect, useState } from "react";
import { Plus, ChevronDown, Check } from "lucide-react";

interface Exercise {
  id: number;
  name: string;
  muscleGroup: string;
}

interface SetEntry {
  setOrder: number;
  weightKg: number;
  reps: number;
  rpe?: number;
}

interface LastLog {
  weightKg: number;
  reps: number;
  date: string;
  setOrder?: number;
}

interface TodaysLog {
  exerciseId: number;
  exerciseName?: string;
  setOrder: number;
  weightKg: number;
  reps: number;
  rpe?: number;
  date: string;
}

export default function WorkoutLogger({ today }: { today: string }) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [sets, setSets] = useState<SetEntry[]>([{ setOrder: 1, weightKg: 0, reps: 0 }]);
  const [lastLogs, setLastLogs] = useState<LastLog[]>([]);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [todaysLog, setTodaysLog] = useState<TodaysLog[]>([]);

  // Split / Template states
  const [split, setSplit] = useState<{ id: number; name: string } | null>(null);
  const [splitExercises, setSplitExercises] = useState<number[]>([]);
  const [isEditingSplit, setIsEditingSplit] = useState(false);
  const [splitName, setSplitName] = useState("");
  const [splitSelection, setSplitSelection] = useState<number[]>([]);

  useEffect(() => {
    fetch("/api/exercises").then(r => r.json()).then(setExercises).catch(() => {});
    fetch(`/api/workout/log?date=${today}`).then(r => r.json()).then(setTodaysLog).catch(() => {});
    
    // Fetch today's split template
    const dayOfWeek = new Date(today + "T00:00:00").getDay();
    fetch(`/api/workout-splits?day=${dayOfWeek}`)
      .then(r => r.json())
      .then(data => {
        if (data && data.split) {
          setSplit(data.split);
          setSplitExercises(data.exercises.map((e: { exerciseId: number }) => e.exerciseId));
        }
      })
      .catch(() => {});
  }, [today]);

  useEffect(() => {
    if (selected) {
      fetch(`/api/workout/log?exerciseId=${selected.id}`)
        .then(r => r.json())
        .then(setLastLogs)
        .catch(() => {});
    }
  }, [selected]);

  const filtered = exercises.filter(e =>
    (e.name || "").toLowerCase().includes((search || "").toLowerCase())
  );

  const grouped = filtered.reduce((acc, ex) => {
    if (!acc[ex.muscleGroup]) acc[ex.muscleGroup] = [];
    acc[ex.muscleGroup].push(ex);
    return acc;
  }, {} as Record<string, Exercise[]>);

  function addSet() {
    setSets(s => [...s, { setOrder: s.length + 1, weightKg: s[s.length - 1]?.weightKg ?? 0, reps: s[s.length - 1]?.reps ?? 0 }]);
  }

  function updateSet(idx: number, field: keyof SetEntry, val: number) {
    setSets(s => s.map((set, i) => i === idx ? { ...set, [field]: val } : set));
  }

  async function saveWorkout() {
    if (!selected) return;
    await fetch("/api/workout/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId: selected.id, date: today, sets }),
    });
    setSaved(true);
    setTodaysLog(prev => [...prev, ...sets.map(s => ({ ...s, exerciseId: selected.id, exerciseName: selected.name, date: today }))]);
    setSets([{ setOrder: 1, weightKg: 0, reps: 0 }]);
    setSelected(null);
    setSearch("");
    setTimeout(() => setSaved(false), 2000);
  }

  const lastSession = lastLogs.length > 0 ? {
    date: lastLogs[0].date,
    sets: lastLogs,
  } : null;

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Workout Log</h2>

      {/* Today's Template */}
      <div style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, padding: "16px", marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: split ? "#f97316" : "#f0f0f0" }}>
            {split ? `Today's Split: ${split.name}` : "No split planned"}
          </h3>
          <button
            onClick={() => {
              setSplitName(split?.name || "");
              setSplitSelection(splitExercises);
              setIsEditingSplit(!isEditingSplit);
            }}
            style={{ fontSize: 13, background: "none", border: "none", color: "#f97316", cursor: "pointer", padding: 0 }}
          >
            {isEditingSplit ? "Cancel" : split ? "Edit" : "Create"}
          </button>
        </div>

        {isEditingSplit ? (
          <div>
            <input
              value={splitName}
              onChange={e => setSplitName(e.target.value)}
              placeholder="Template Name (e.g. Chest & Triceps)"
              style={{ width: "100%", background: "#2a2a2a", border: "none", padding: "12px", borderRadius: 8, color: "#f0f0f0", marginBottom: 10, boxSizing: "border-box" }}
            />
            <div style={{ maxHeight: 200, overflowY: "auto", background: "#2a2a2a", borderRadius: 8, padding: 8, marginBottom: 12 }}>
              <input 
                placeholder="Filter exercises..." 
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ width: "100%", background: "#1a1a1a", border: "none", padding: "8px", borderRadius: 6, color: "#f0f0f0", marginBottom: 8, boxSizing: "border-box" }}
              />
              {filtered.map(ex => (
                <label key={ex.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px", borderBottom: "1px solid #333", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={splitSelection.includes(ex.id)}
                    onChange={e => {
                      if (e.target.checked) setSplitSelection(s => [...s, ex.id]);
                      else setSplitSelection(s => s.filter(id => id !== ex.id));
                    }}
                  />
                  <span style={{ fontSize: 14 }}>{ex.name}</span>
                </label>
              ))}
              {search && filtered.length === 0 && (
                <button
                  onClick={async (e) => {
                    e.preventDefault();
                    if (!search.trim()) return;
                    const res = await fetch("/api/exercises", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: search.trim(), muscleGroup: "Custom" })
                    });
                    if (res.ok) {
                      const newEx = await res.json();
                      setExercises(prev => [...prev, newEx]);
                      setSplitSelection(s => [...s, newEx.id]);
                      setSearch("");
                    }
                  }}
                  style={{ width: "100%", padding: "10px", marginTop: 8, background: "#3a3a3a", color: "#f97316", border: "1px dashed #f97316", borderRadius: 6, cursor: "pointer", fontSize: 14 }}
                >
                  {`Create & Add "${search}"`}
                </button>
              )}
            </div>
            <button
              onClick={async () => {
                if (!splitName) return;
                const d = new Date(today + "T00:00:00").getDay();
                const res = await fetch("/api/workout-splits", {
                  method: "POST", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name: splitName, dayOfWeek: d, exerciseIds: splitSelection })
                });
                if (res.ok) {
                  setSplit({ id: Date.now(), name: splitName });
                  setSplitExercises(splitSelection);
                  setIsEditingSplit(false);
                }
              }}
              style={{ width: "100%", background: "#f97316", border: "none", color: "#fff", padding: "12px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
            >
              Save Template
            </button>
          </div>
        ) : splitExercises.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {splitExercises.map(exId => {
              const ex = exercises.find(e => e.id === exId);
              if (!ex) return null;
              return (
                <div
                  key={ex.id}
                  onClick={() => setSelected(ex)}
                  style={{ padding: "10px 14px", background: "#2a2a2a", borderRadius: 8, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{ex.name}</span>
                  <Plus size={16} color="#888" />
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Create a template to quickly add exercises to today&apos;s workout.</p>
        )}
      </div>

      <div style={{ height: 1, background: "#2a2a2a", margin: "0 0 16px" }} />

      {/* Exercise selector */}
      <div
        onClick={() => setShowSearch(!showSearch)}
        style={{
          background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12,
          padding: "14px 16px", marginBottom: 12, cursor: "pointer",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}
      >
        <span style={{ color: selected ? "#f0f0f0" : "#666" }}>
          {selected ? selected.name : "Select exercise..."}
        </span>
        <ChevronDown size={18} color="#666" />
      </div>

      {showSearch && (
        <div style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
          <input
            autoFocus
            placeholder="Search exercises..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: "100%", background: "#2a2a2a", border: "none", borderBottom: "1px solid #2a2a2a", padding: "12px 16px", color: "#f0f0f0", fontSize: 16, boxSizing: "border-box" }}
          />
          <div style={{ maxHeight: 300, overflowY: "auto" }}>
            {Object.entries(grouped).map(([group, exs]) => (
              <div key={group}>
                <p style={{ margin: 0, padding: "8px 16px 4px", fontSize: 11, color: "#f97316", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{group}</p>
                {exs.map(ex => (
                  <div
                    key={ex.id}
                    onClick={() => { setSelected(ex); setShowSearch(false); }}
                    style={{ padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #222", fontSize: 15 }}
                  >
                    {ex.name}
                  </div>
                ))}
              </div>
            ))}
            {search && filtered.length === 0 && (
              <div style={{ padding: "12px 16px" }}>
                <button
                  onClick={async (e) => {
                    e.preventDefault();
                    if (!search.trim()) return;
                    const res = await fetch("/api/exercises", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: search.trim(), muscleGroup: "Custom" })
                    });
                    if (res.ok) {
                      const newEx = await res.json();
                      setExercises(prev => [...prev, newEx]);
                      setSelected(newEx);
                      setShowSearch(false);
                      setSearch("");
                    }
                  }}
                  style={{ width: "100%", padding: "10px", background: "#3a3a3a", color: "#f97316", border: "1px dashed #f97316", borderRadius: 6, cursor: "pointer", fontSize: 14 }}
                >
                  {`Create & Select "${search}"`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Last session */}
      {selected && lastSession && (
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: "12px 16px", marginBottom: 12, border: "1px solid #2a2a2a" }}>
          <p style={{ margin: "0 0 6px", fontSize: 12, color: "#888" }}>Last session — {lastSession.date}</p>
          {lastSession.sets.slice(0, 5).map((s, i) => (
            <p key={i} style={{ margin: "2px 0", fontSize: 14, color: "#aaa" }}>
              Set {s.setOrder ?? i + 1}: <strong style={{ color: "#f0f0f0" }}>{s.weightKg}kg × {s.reps} reps</strong>
            </p>
          ))}
          <p style={{ margin: "8px 0 0", fontSize: 12, color: "#f97316" }}>
            💡 Try: {lastSession.sets[0]?.weightKg + 2.5}kg × {lastSession.sets[0]?.reps} reps
          </p>
        </div>
      )}

      {/* Set logger */}
      {selected && (
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{selected.name}</h3>
          {sets.map((set, idx) => (
            <div key={idx} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "center" }}>
              <span style={{ color: "#666", fontSize: 13, minWidth: 44 }}>Set {set.setOrder}</span>
              <div style={{ flex: 1 }}>
                <input
                  type="number"
                  placeholder="kg"
                  value={set.weightKg || ""}
                  onChange={e => updateSet(idx, "weightKg", Number(e.target.value))}
                  style={{ width: "100%", background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, padding: "10px 12px", color: "#f0f0f0", fontSize: 16, boxSizing: "border-box" }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <input
                  type="number"
                  placeholder="reps"
                  value={set.reps || ""}
                  onChange={e => updateSet(idx, "reps", Number(e.target.value))}
                  style={{ width: "100%", background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, padding: "10px 12px", color: "#f0f0f0", fontSize: 16, boxSizing: "border-box" }}
                />
              </div>
            </div>
          ))}

          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button
              onClick={addSet}
              style={{ flex: 1, background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, padding: 12, color: "#f0f0f0", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
            >
              <Plus size={16} /> Add Set
            </button>
            <button
              onClick={saveWorkout}
              style={{ flex: 2, background: saved ? "#22c55e" : "#f97316", border: "none", borderRadius: 8, padding: 12, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
            >
              {saved ? "✓ Saved!" : "Save Exercise"}
            </button>
          </div>
        </div>
      )}

      {/* Today's log summary */}
      {todaysLog.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 10, color: "#888" }}>Today&apos;s session</h3>
          {Array.from(new Set(todaysLog.map(l => l.exerciseId))).map(eid => {
            const exSets = todaysLog.filter(l => l.exerciseId === eid);
            const foundEx = exercises.find(e => e.id === eid);
            const displayTitle = exSets[0]?.exerciseName ?? foundEx?.name ?? `Exercise #${eid}`;
            
            return (
              <div key={eid} style={{ background: "#1a1a1a", borderRadius: 10, padding: "12px 14px", marginBottom: 8, border: "1px solid #2a2a2a" }}>
                <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: 14 }}>{displayTitle}</p>
                {exSets.map((s, i) => (
                  <p key={i} style={{ margin: "2px 0", fontSize: 13, color: "#aaa" }}>
                    Set {s.setOrder}: {s.weightKg}kg × {s.reps} reps
                  </p>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}