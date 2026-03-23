import { sql } from "drizzle-orm";
import { text, integer, real, sqliteTable } from "drizzle-orm/sqlite-core";

export const exercises = sqliteTable("exercises", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  muscleGroup: text("muscle_group").notNull(),
  isCustom: integer("is_custom", { mode: "boolean" }).default(false),
});

export const workoutSplits = sqliteTable("workout_splits", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Mon, 6=Sun
  name: text("name").notNull(), // e.g. "Chest & Biceps"
});

export const splitExercises = sqliteTable("split_exercises", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  splitId: integer("split_id").notNull(),
  exerciseId: integer("exercise_id").notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const workoutLogs = sqliteTable("workout_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  exerciseId: integer("exercise_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  setOrder: integer("set_order").notNull(),
  weightKg: real("weight_kg").notNull(),
  reps: integer("reps").notNull(),
  rpe: integer("rpe"), // optional 1-10
});

export const nutritionEntries = sqliteTable("nutrition_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  foodName: text("food_name").notNull(),
  quantityG: real("quantity_g").notNull(),
  calories: real("calories").notNull(),
  proteinG: real("protein_g").notNull(),
  carbsG: real("carbs_g").notNull(),
  fatG: real("fat_g").notNull(),
  source: text("source").notNull().default("manual"), // 'ai_parsed' | 'manual'
});

export const foodCache = sqliteTable("food_cache", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  searchKey: text("search_key").notNull().unique(), // normalized food string
  foodName: text("food_name").notNull(),
  caloriesPer100g: real("calories_per_100g").notNull(),
  proteinPer100g: real("protein_per_100g").notNull(),
  carbsPer100g: real("carbs_per_100g").notNull(),
  fatPer100g: real("fat_per_100g").notNull(),
});

export const bodyMetrics = sqliteTable("body_metrics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull().unique(),
  weightKg: real("weight_kg").notNull(),
  bodyFatPct: real("body_fat_pct"),
});

export const userGoals = sqliteTable("user_goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  currentWeightKg: real("current_weight_kg").notNull(),
  targetWeightKg: real("target_weight_kg").notNull(),
  targetDate: text("target_date").notNull(),
  dailyCalorieGoal: integer("daily_calorie_goal").notNull(),
  dailyProteinGoal: integer("daily_protein_goal").notNull(),
  dailyStepGoal: integer("daily_step_goal").default(8000),
  activityLevel: text("activity_level").notNull().default("moderate"),
});