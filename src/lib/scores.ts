import type {
  CheckIn,
  FinanceEntry,
  FinanceTarget,
  Skill,
  Habit,
  HabitLog,
} from "@/db/schema";
import { clamp } from "./format";

export type Mode =
  | "Recovery Mode"
  | "Build Mode"
  | "Focus Mode"
  | "Deep Work Mode"
  | "Learning Mode";

// Compute recovery (0-100) from a single check-in
export function computeRecovery(c: {
  sleepHours: number;
  sleepQuality: number;
  energy: number;
  body: number;
  stress: number;
}): number {
  const sleepScore = clamp((c.sleepHours / 8) * 100); // 8h = full
  const qualityScore = c.sleepQuality * 10;
  const energyScore = c.energy * 10;
  const bodyScore = c.body * 10;
  const stressScore = (10 - c.stress) * 10;
  const recovery =
    sleepScore * 0.3 +
    qualityScore * 0.2 +
    energyScore * 0.2 +
    bodyScore * 0.15 +
    stressScore * 0.15;
  return Math.round(clamp(recovery));
}

// Suggest a mode from the check-in
export function suggestMode(c: {
  recovery: number;
  energy: number;
  stress: number;
  focus?: string | null;
}): Mode {
  if (c.recovery < 45 || c.energy <= 3) return "Recovery Mode";
  if (c.stress >= 8) return "Focus Mode";
  if (c.recovery >= 80 && c.energy >= 8) return "Deep Work Mode";
  if (c.energy >= 6 && c.recovery >= 60) return "Build Mode";
  return "Learning Mode";
}

export function modeRecommendation(mode: Mode): string[] {
  switch (mode) {
    case "Recovery Mode":
      return [
        "Prioritaskan istirahat & tidur lebih awal malam ini",
        "Kerjakan hanya 1 tugas ringan (review code / baca dokumentasi)",
        "Hidrasi + jalan kaki ringan 15 menit",
      ];
    case "Focus Mode":
      return [
        "Turunkan beban: pilih 1 prioritas tunggal",
        "Teknik Pomodoro 25/5 untuk meredam stres",
        "Tunda keputusan besar sampai stres turun",
      ];
    case "Deep Work Mode":
      return [
        "Manfaatkan energi puncak untuk tugas tersulit",
        "Blokir 90 menit deep work tanpa distraksi",
        "Kerjakan fitur inti KForLife / belajar konsep berat",
      ];
    case "Build Mode":
      return [
        "Eksekusi next action di Project Center",
        "Sesi belajar skill yang tertinggal 1-2 jam",
        "Selesaikan habit harian inti",
      ];
    case "Learning Mode":
      return [
        "Fokus pada belajar & latihan terstruktur",
        "Catat 1 konsep baru hari ini",
        "Kerjakan 1 latihan coding kecil",
      ];
  }
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

// HEALTH SCORE from recent check-ins
export function healthScore(recent: CheckIn[]): number {
  if (recent.length === 0) return 0;
  const sleep = avg(recent.map((c) => clamp((c.sleepHours / 8) * 100)));
  const energy = avg(recent.map((c) => c.energy * 10));
  const body = avg(recent.map((c) => c.body * 10));
  const stress = avg(recent.map((c) => (10 - c.stress) * 10));
  const water = avg(recent.map((c) => clamp((c.water / 2.5) * 100)));
  const activity = avg(recent.map((c) => clamp((c.activityMinutes / 30) * 100)));
  return Math.round(
    clamp(
      sleep * 0.25 +
        energy * 0.2 +
        body * 0.2 +
        stress * 0.15 +
        water * 0.1 +
        activity * 0.1,
    ),
  );
}

// CAREER SCORE from skills + learning consistency
export function careerScore(
  skills: Skill[],
  learningDaysLast7: number,
): number {
  if (skills.length === 0) return 0;
  const skillAvg = avg(
    skills.map((s) => clamp((s.level / Math.max(s.targetLevel, 1)) * 100)),
  );
  const consistency = clamp((learningDaysLast7 / 7) * 100);
  return Math.round(clamp(skillAvg * 0.7 + consistency * 0.3));
}

// FINANCE SCORE
export function financeScore(
  savingsRate: number, // 0-1
  emergencyMonths: number, // months covered
  targetProgress: number, // 0-100 avg
): number {
  const savings = clamp(savingsRate * 100 * 2.5); // 40% rate => 100
  const emergency = clamp((emergencyMonths / 6) * 100);
  return Math.round(
    clamp(savings * 0.4 + emergency * 0.35 + targetProgress * 0.25),
  );
}

// DISCIPLINE SCORE from habit completion + checkin consistency
export function disciplineScore(
  habits: Habit[],
  logs: HabitLog[],
  checkinDaysLast7: number,
): number {
  let completion = 0;
  if (habits.length > 0) {
    const totalTarget = habits.reduce((a, h) => a + h.targetPerWeek, 0);
    const done = logs.filter((l) => l.completed).length;
    completion = clamp((done / Math.max(totalTarget, 1)) * 100);
  }
  const consistency = clamp((checkinDaysLast7 / 7) * 100);
  return Math.round(clamp(completion * 0.65 + consistency * 0.35));
}

export function lifeScore(scores: {
  health: number;
  career: number;
  finance: number;
  discipline: number;
}): number {
  return Math.round(
    scores.health * 0.3 +
      scores.career * 0.3 +
      scores.finance * 0.2 +
      scores.discipline * 0.2,
  );
}

// ---- Finance computations ----
export function computeFinance(
  entries: FinanceEntry[],
  targets: FinanceTarget[],
) {
  const income = entries
    .filter((e) => e.type === "income")
    .reduce((a, e) => a + e.amount, 0);
  const expense = entries
    .filter((e) => e.type === "expense")
    .reduce((a, e) => a + e.amount, 0);
  const cashFlow = income - expense;
  const savingsRate = income > 0 ? cashFlow / income : 0;

  // monthly averages based on distinct months present
  const months = new Set(entries.map((e) => e.date.slice(0, 7)));
  const monthCount = Math.max(months.size, 1);
  const monthlyExpense = expense / monthCount;
  const monthlyIncome = income / monthCount;
  const monthlySaving = (cashFlow) / monthCount;

  const emergencyTarget = targets.find((t) => t.category === "safety");
  const emergencyMonths =
    monthlyExpense > 0 && emergencyTarget
      ? emergencyTarget.currentAmount / monthlyExpense
      : 0;

  const targetProgress =
    targets.length > 0
      ? targets.reduce(
          (a, t) => a + clamp((t.currentAmount / t.targetAmount) * 100),
          0,
        ) / targets.length
      : 0;

  return {
    income,
    expense,
    cashFlow,
    savingsRate,
    monthlyIncome,
    monthlyExpense,
    monthlySaving,
    emergencyMonths,
    targetProgress,
  };
}

// Project savings into the future
export function projectSavings(monthlySaving: number, months: number) {
  const data: { month: number; amount: number }[] = [];
  for (let m = 1; m <= months; m++) {
    data.push({ month: m, amount: Math.max(0, monthlySaving) * m });
  }
  return data;
}
