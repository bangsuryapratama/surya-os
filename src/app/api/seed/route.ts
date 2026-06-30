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
import { computeRecovery, suggestMode } from "@/lib/scores";
import { dateISO } from "@/lib/format";

export const dynamic = "force-dynamic";

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function randInt(min: number, max: number) {
  return Math.round(rand(min, max));
}

export async function POST() {
  // Idempotent: skip if already seeded
  const existing = await db.select().from(checkIns).limit(1);
  if (existing.length > 0) {
    return Response.json({ ok: true, seeded: false, message: "already seeded" });
  }

  // --- Skills ---
  const skillRows = [
    { name: "Laravel", category: "backend", level: 62, targetLevel: 90, hours: 180, color: "#ef4444", roadmap: "Eloquent relations & queues" },
    { name: "Flutter", category: "mobile", level: 41, targetLevel: 85, hours: 95, color: "#06b6d4", roadmap: "State management (Riverpod)" },
    { name: "React", category: "frontend", level: 55, targetLevel: 90, hours: 140, color: "#38bdf8", roadmap: "Hooks & data fetching" },
    { name: "PHP", category: "backend", level: 70, targetLevel: 90, hours: 220, color: "#8b5cf6", roadmap: "OOP & design patterns" },
    { name: "Database", category: "backend", level: 58, targetLevel: 90, hours: 120, color: "#f59e0b", roadmap: "Indexing & normalization" },
    { name: "Git", category: "tools", level: 66, targetLevel: 85, hours: 70, color: "#f97316", roadmap: "Rebase & team workflow" },
    { name: "UI/UX", category: "design", level: 38, targetLevel: 75, hours: 60, color: "#ec4899", roadmap: "Design systems & Figma" },
  ];
  const insertedSkills = await db.insert(skills).values(skillRows).returning();

  // --- Habits ---
  const habitRows = [
    { name: "Coding", icon: "code", color: "#6366f1", targetPerWeek: 6 },
    { name: "Belajar", icon: "book", color: "#06b6d4", targetPerWeek: 6 },
    { name: "Ibadah", icon: "moon", color: "#10b981", targetPerWeek: 7 },
    { name: "Menabung", icon: "wallet", color: "#f59e0b", targetPerWeek: 7 },
    { name: "Membaca", icon: "book-open", color: "#8b5cf6", targetPerWeek: 5 },
    { name: "Olahraga", icon: "dumbbell", color: "#ef4444", targetPerWeek: 4 },
  ];
  const insertedHabits = await db.insert(habits).values(habitRows).returning();

  // --- 30 days of check-ins, skill logs, habit logs ---
  const checkinValues: (typeof checkIns.$inferInsert)[] = [];
  const skillLogValues: (typeof skillLogs.$inferInsert)[] = [];
  const habitLogValues: (typeof habitLogs.$inferInsert)[] = [];
  const foci = [
    "Selesaikan modul auth KForLife",
    "Belajar Riverpod di Flutter",
    "Refactor komponen React",
    "Latihan SQL query optimization",
    "Deep work fitur dashboard",
    "Review materi Laravel queue",
  ];

  let weight = 64.5;
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = dateISO(d);
    const trendUp = (29 - i) / 29; // improving over time

    const sleepHours = +rand(5.5 + trendUp * 1.5, 7.5 + trendUp).toFixed(1);
    const sleepQuality = randInt(4 + trendUp * 3, 7 + trendUp * 2);
    const energy = randInt(4 + trendUp * 2, 7 + trendUp * 2);
    const mood = randInt(4 + trendUp * 2, 8);
    const body = randInt(5, 8);
    const stress = randInt(2, 6 - trendUp * 2);
    const water = +rand(1.2, 2.8).toFixed(1);
    const activity = randInt(0, 45);
    weight = +(weight - rand(0, 0.08)).toFixed(1);

    const recovery = computeRecovery({ sleepHours, sleepQuality, energy, body, stress });
    const mode = suggestMode({ recovery, energy, stress });

    checkinValues.push({
      date: iso,
      sleepTime: "23:" + randInt(0, 59).toString().padStart(2, "0"),
      wakeTime: "06:" + randInt(0, 59).toString().padStart(2, "0"),
      sleepHours,
      sleepQuality: Math.min(10, sleepQuality),
      energy: Math.min(10, energy),
      mood: Math.min(10, mood),
      body,
      stress: Math.max(1, stress),
      water,
      weight,
      activityMinutes: activity,
      mainFocus: foci[randInt(0, foci.length - 1)],
      mode,
      recovery,
    });

    // skill logs: 1-2 skills studied most days
    if (Math.random() > 0.25) {
      const s = insertedSkills[randInt(0, insertedSkills.length - 1)];
      skillLogValues.push({ skillId: s.id, date: iso, hours: +rand(0.5, 2.5).toFixed(1), note: "Sesi belajar" });
    }
    if (Math.random() > 0.6) {
      const s = insertedSkills[randInt(0, insertedSkills.length - 1)];
      skillLogValues.push({ skillId: s.id, date: iso, hours: +rand(0.5, 1.5).toFixed(1), note: "Latihan" });
    }

    // habit logs
    for (const h of insertedHabits) {
      const prob = 0.45 + trendUp * 0.4;
      if (Math.random() < prob) {
        habitLogValues.push({ habitId: h.id, date: iso, completed: true });
      }
    }
  }

  await db.insert(checkIns).values(checkinValues);
  await db.insert(skillLogs).values(skillLogValues);
  await db.insert(habitLogs).values(habitLogValues);

  // --- Finance (last 3 months) ---
  const financeValues: (typeof financeEntries.$inferInsert)[] = [];
  for (let m = 2; m >= 0; m--) {
    const base = new Date();
    base.setMonth(base.getMonth() - m);
    const y = base.getFullYear();
    const mo = (base.getMonth() + 1).toString().padStart(2, "0");
    financeValues.push({ date: `${y}-${mo}-01`, type: "income", category: "Gaji Magang", amount: 3500000, note: "Gaji bulanan" });
    financeValues.push({ date: `${y}-${mo}-12`, type: "income", category: "Freelance", amount: randInt(800, 2500) * 1000, note: "Project freelance" });
    financeValues.push({ date: `${y}-${mo}-03`, type: "expense", category: "Makan", amount: randInt(900, 1300) * 1000, note: "Kebutuhan harian" });
    financeValues.push({ date: `${y}-${mo}-05`, type: "expense", category: "Transport", amount: randInt(250, 450) * 1000 });
    financeValues.push({ date: `${y}-${mo}-08`, type: "expense", category: "Internet & Tools", amount: randInt(200, 400) * 1000 });
    financeValues.push({ date: `${y}-${mo}-20`, type: "expense", category: "Hiburan", amount: randInt(150, 500) * 1000 });
    financeValues.push({ date: `${y}-${mo}-25`, type: "expense", category: "Belajar (course)", amount: randInt(100, 350) * 1000 });
  }
  await db.insert(financeEntries).values(financeValues);

  // --- Finance targets ---
  await db.insert(financeTargets).values([
    { name: "Laptop Baru (Dev)", category: "gadget", targetAmount: 18000000, currentAmount: 6200000, deadline: null, icon: "laptop" },
    { name: "Dana Darurat", category: "safety", targetAmount: 15000000, currentAmount: 4800000, icon: "shield" },
    { name: "Investasi (Reksadana)", category: "invest", targetAmount: 25000000, currentAmount: 3100000, icon: "trending-up" },
    { name: "Sertifikasi AWS", category: "goal", targetAmount: 2500000, currentAmount: 900000, icon: "award" },
  ]);

  // --- Projects ---
  await db.insert(projects).values([
    { name: "KForLife", type: "product", description: "Platform produktivitas berbasis komunitas", progress: 47, priority: "critical", status: "active", nextAction: "Implementasi sistem notifikasi", deadline: null },
    { name: "Portfolio Website", type: "portfolio", description: "Website portofolio personal dengan Next.js", progress: 70, priority: "high", status: "active", nextAction: "Tambah halaman case study" },
    { name: "Freelance: Toko Online", type: "freelance", description: "E-commerce Laravel untuk klien UMKM", progress: 30, priority: "high", status: "active", nextAction: "Setup payment gateway" },
    { name: "Eksperimen: AI Notes", type: "experiment", description: "Eksperimen catatan dengan ringkasan AI", progress: 15, priority: "low", status: "paused", nextAction: "Riset model embedding" },
  ]);

  // --- Visions ---
  await db.insert(visions).values([
    { age: 20, category: "career", title: "Junior Software Engineer", description: "Magang/kerja sebagai developer & kuasai 1 stack utama", achieved: false },
    { age: 20, category: "finance", title: "Dana darurat 3 bulan", description: "Tabungan stabil & laptop developer", achieved: false },
    { age: 20, category: "health", title: "Pola tidur 7-8 jam", description: "Rutin olahraga 3x seminggu", achieved: false },
    { age: 20, category: "life", title: "Konsistensi belajar harian", description: "Bangun sistem & disiplin diri", achieved: true },
    { age: 25, category: "career", title: "Mid/Senior Engineer", description: "Spesialisasi fullstack, mentor junior", achieved: false },
    { age: 25, category: "finance", title: "Investasi 100jt", description: "Portofolio investasi & passive income awal", achieved: false },
    { age: 25, category: "health", title: "Bugar & berat ideal", description: "Gaya hidup sehat berkelanjutan", achieved: false },
    { age: 25, category: "life", title: "Punya produk sendiri", description: "KForLife memiliki pengguna aktif", achieved: false },
    { age: 30, category: "career", title: "Tech Lead / Founder", description: "Memimpin tim atau startup sendiri", achieved: false },
    { age: 30, category: "finance", title: "Financial freedom path", description: "Aset produktif & rumah", achieved: false },
    { age: 30, category: "health", title: "Kesehatan jangka panjang", description: "Kebiasaan sehat sudah otomatis", achieved: false },
    { age: 30, category: "life", title: "Berdampak bagi banyak orang", description: "Produk/komunitas yang bermanfaat", achieved: false },
  ]);

  return Response.json({ ok: true, seeded: true });
}
