import { db } from "@/db";
import {
  checkIns,
  financeEntries,
  financeTargets,
  skills,
  skillLogs,
  projects,
  habits,
  habitLogs,
  visions,
} from "@/db/schema";
import { and, desc, gte, asc } from "drizzle-orm";
import { daysAgoISO } from "./format";
import {
  healthScore,
  careerScore,
  financeScore,
  disciplineScore,
  lifeScore,
  computeFinance,
} from "./scores";

export async function getOverview() {
  const last30 = daysAgoISO(30);
  const last7 = daysAgoISO(7);

  const [
    recentCheckins,
    allFinance,
    targets,
    allSkills,
    recentSkillLogs,
    allProjects,
    allHabits,
    recentHabitLogs,
  ] = await Promise.all([
    db
      .select()
      .from(checkIns)
      .where(gte(checkIns.date, last30))
      .orderBy(asc(checkIns.date)),
    db.select().from(financeEntries),
    db.select().from(financeTargets).orderBy(asc(financeTargets.id)),
    db.select().from(skills).orderBy(asc(skills.id)),
    db.select().from(skillLogs).where(gte(skillLogs.date, last7)),
    db.select().from(projects).orderBy(asc(projects.id)),
    db.select().from(habits).orderBy(asc(habits.id)),
    db.select().from(habitLogs).where(gte(habitLogs.date, last7)),
  ]);

  const last7Checkins = recentCheckins.filter((c) => c.date >= last7);

  const learningDays = new Set(recentSkillLogs.map((l) => l.date)).size;
  const checkinDays = new Set(last7Checkins.map((c) => c.date)).size;

  const fin = computeFinance(allFinance, targets);

  const health = healthScore(last7Checkins);
  const career = careerScore(allSkills, learningDays);
  const finance = financeScore(
    fin.savingsRate,
    fin.emergencyMonths,
    fin.targetProgress,
  );
  const discipline = disciplineScore(allHabits, recentHabitLogs, checkinDays);
  const life = lifeScore({ health, career, finance, discipline });

  // trend: build life score series from each day's data is complex; approximate
  // using health-related daily metrics for trend visualization.
  const trend = recentCheckins.map((c) => ({
    date: c.date,
    recovery: c.recovery,
    energy: c.energy * 10,
    mood: c.mood * 10,
    sleep: Math.round((c.sleepHours / 8) * 100),
  }));

  const today = recentCheckins[recentCheckins.length - 1] ?? null;

  return {
    scores: { life, health, career, finance, discipline },
    fin,
    trend,
    today,
    counts: {
      activeProjects: allProjects.filter((p) => p.status === "active").length,
      habits: allHabits.length,
      skills: allSkills.length,
      learningDays,
      checkinDays,
    },
  };
}

export async function getCheckins(limit = 30) {
  return db
    .select()
    .from(checkIns)
    .orderBy(desc(checkIns.date))
    .limit(limit);
}

export async function getFinance() {
  const [entries, targets] = await Promise.all([
    db.select().from(financeEntries).orderBy(desc(financeEntries.date)),
    db.select().from(financeTargets).orderBy(asc(financeTargets.id)),
  ]);
  return { entries, targets, computed: computeFinance(entries, targets) };
}

export async function getSkills() {
  const last30 = daysAgoISO(30);
  const [allSkills, logs] = await Promise.all([
    db.select().from(skills).orderBy(asc(skills.id)),
    db.select().from(skillLogs).where(gte(skillLogs.date, last30)),
  ]);
  return { skills: allSkills, logs };
}

export async function getProjects() {
  return db.select().from(projects).orderBy(asc(projects.id));
}

export async function getHabits() {
  const last30 = daysAgoISO(30);
  const [allHabits, logs] = await Promise.all([
    db.select().from(habits).orderBy(asc(habits.id)),
    db.select().from(habitLogs).where(gte(habitLogs.date, last30)),
  ]);
  return { habits: allHabits, logs };
}

export async function getVisions() {
  return db.select().from(visions).orderBy(asc(visions.age));
}

export async function getHealthData() {
  const last30 = daysAgoISO(30);
  return db
    .select()
    .from(checkIns)
    .where(gte(checkIns.date, last30))
    .orderBy(asc(checkIns.date));
}

export { and, gte };
