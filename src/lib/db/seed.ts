import { db } from "./index";
import { exercises, workoutSplits, splitExercises } from "./schema";

const defaultExercises = [
  { name: "Bench Press", muscleGroup: "Chest" },
  { name: "Incline Dumbbell Press", muscleGroup: "Chest" },
  { name: "Cable Fly", muscleGroup: "Chest" },
  { name: "Pull Up", muscleGroup: "Back" },
  { name: "Barbell Row", muscleGroup: "Back" },
  { name: "Lat Pulldown", muscleGroup: "Back" },
  { name: "Seated Cable Row", muscleGroup: "Back" },
  { name: "Overhead Press", muscleGroup: "Shoulders" },
  { name: "Lateral Raise", muscleGroup: "Shoulders" },
  { name: "Face Pull", muscleGroup: "Shoulders" },
  { name: "Squat", muscleGroup: "Legs" },
  { name: "Romanian Deadlift", muscleGroup: "Legs" },
  { name: "Leg Press", muscleGroup: "Legs" },
  { name: "Leg Curl", muscleGroup: "Legs" },
  { name: "Calf Raise", muscleGroup: "Legs" },
  { name: "Deadlift", muscleGroup: "Back" },
  { name: "Barbell Curl", muscleGroup: "Biceps" },
  { name: "Hammer Curl", muscleGroup: "Biceps" },
  { name: "Tricep Pushdown", muscleGroup: "Triceps" },
  { name: "Skull Crusher", muscleGroup: "Triceps" },
  { name: "Dips", muscleGroup: "Triceps" },
  { name: "Plank", muscleGroup: "Core" },
  { name: "Cable Crunch", muscleGroup: "Core" },
];

async function seed() {
  console.log("Seeding exercises...");
  await db.insert(exercises).values(defaultExercises).onConflictDoNothing();

  console.log("Seeding default splits...");
  const splits = await db
    .insert(workoutSplits)
    .values([
      { dayOfWeek: 0, name: "Chest & Biceps" },
      { dayOfWeek: 1, name: "Back & Triceps" },
      { dayOfWeek: 2, name: "Rest" },
      { dayOfWeek: 3, name: "Shoulders & Core" },
      { dayOfWeek: 4, name: "Legs" },
      { dayOfWeek: 5, name: "Rest" },
      { dayOfWeek: 6, name: "Rest" },
    ])
    .returning();

  console.log("Done seeding!");
}

seed().catch(console.error);