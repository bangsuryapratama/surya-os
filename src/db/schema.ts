import {
  pgTable,
  serial,
  text,
  integer,
  real,
  date,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// SURYA OS — Personal Operating System schema
// ---------------------------------------------------------------------------

// Daily Check-In — the heartbeat of the system
export const checkIns = pgTable("check_ins", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  sleepTime: text("sleep_time"), // e.g. "23:30"
  wakeTime: text("wake_time"), // e.g. "06:30"
  sleepHours: real("sleep_hours").notNull().default(0),
  sleepQuality: integer("sleep_quality").notNull().default(5), // 1-10
  energy: integer("energy").notNull().default(5), // 1-10
  mood: integer("mood").notNull().default(5), // 1-10
  body: integer("body").notNull().default(5), // physical condition 1-10
  stress: integer("stress").notNull().default(5), // 1-10
  water: real("water").notNull().default(0), // liters
  weight: real("weight"), // kg
  activityMinutes: integer("activity_minutes").notNull().default(0),
  mainFocus: text("main_focus"),
  mode: text("mode").notNull().default("Build Mode"),
  recovery: integer("recovery").notNull().default(0), // computed 0-100
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Finance ledger
export const financeEntries = pgTable("finance_entries", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  type: text("type").notNull(), // "income" | "expense"
  category: text("category").notNull(),
  amount: real("amount").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Finance targets (laptop, emergency fund, investment...)
export const financeTargets = pgTable("finance_targets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // gadget | safety | invest | goal
  targetAmount: real("target_amount").notNull(),
  currentAmount: real("current_amount").notNull().default(0),
  deadline: date("deadline"),
  icon: text("icon").notNull().default("target"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Developer skills
export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // backend | frontend | mobile | tools | design
  level: integer("level").notNull().default(0), // 0-100
  targetLevel: integer("target_level").notNull().default(100),
  hours: real("hours").notNull().default(0),
  color: text("color").notNull().default("#6366f1"),
  roadmap: text("roadmap"), // current roadmap stage
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Learning sessions per skill
export const skillLogs = pgTable("skill_logs", {
  id: serial("id").primaryKey(),
  skillId: integer("skill_id").notNull(),
  date: date("date").notNull(),
  hours: real("hours").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Projects
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // product | portfolio | freelance | experiment
  description: text("description"),
  progress: integer("progress").notNull().default(0), // 0-100
  priority: text("priority").notNull().default("medium"), // low | medium | high | critical
  status: text("status").notNull().default("active"), // active | paused | done
  deadline: date("deadline"),
  nextAction: text("next_action"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Habits
export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("check"),
  color: text("color").notNull().default("#6366f1"),
  targetPerWeek: integer("target_per_week").notNull().default(7),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const habitLogs = pgTable("habit_logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id").notNull(),
  date: date("date").notNull(),
  completed: boolean("completed").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Future Vision
export const visions = pgTable("visions", {
  id: serial("id").primaryKey(),
  age: integer("age").notNull(), // 20 | 25 | 30
  category: text("category").notNull(), // career | finance | health | life
  title: text("title").notNull(),
  description: text("description"),
  achieved: boolean("achieved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type CheckIn = typeof checkIns.$inferSelect;
export type FinanceEntry = typeof financeEntries.$inferSelect;
export type FinanceTarget = typeof financeTargets.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type SkillLog = typeof skillLogs.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Habit = typeof habits.$inferSelect;
export type HabitLog = typeof habitLogs.$inferSelect;
export type Vision = typeof visions.$inferSelect;
