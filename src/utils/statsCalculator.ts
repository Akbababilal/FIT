import { ExamResult } from '../types/exam';
import { Task } from '../constants/mockData';
import { SUBJECTS, Subject } from '../constants/subjects';

// ── Yardımcılar ───────────────────────────────────────────────────────────────

const TR_DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function parseDuration(duration: string): number {
  const m = duration.match(/(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

function getSubjectById(id: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

function getWeekStart(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay(); // 0 = Pazar
  const diff = day === 0 ? -6 : 1 - day; // Pazartesi = hafta başı
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

function filterByPeriod(tasks: Task[], period: 'week' | 'month' | 'all'): Task[] {
  if (period === 'all') return tasks;
  const today = new Date();
  const cutoff = new Date(today);
  if (period === 'week') cutoff.setDate(today.getDate() - 7);
  else cutoff.setDate(today.getDate() - 30);
  const cutoffStr = cutoff.toISOString().split('T')[0];
  return tasks.filter((t) => (t.date ?? getTodayStr()) >= cutoffStr);
}

function getCurrentStreak(tasks: Task[]): number {
  const completedDates = new Set<string>();
  const todayStr = getTodayStr();
  tasks.forEach((t) => {
    if (t.completed) completedDates.add(t.date ?? todayStr);
  });
  let streak = 0;
  const cur = new Date();
  for (let i = 0; i < 365; i++) {
    const s = cur.toISOString().split('T')[0];
    if (!completedDates.has(s)) break;
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
}

function getRecordStreak(tasks: Task[]): number {
  const dates = Array.from(
    new Set(tasks.filter((t) => t.completed && t.date).map((t) => t.date!))
  ).sort();
  let max = 0;
  let cur = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff =
      (new Date(dates[i]).getTime() - new Date(dates[i - 1]).getTime()) / 86400000;
    if (diff === 1) {
      cur++;
      max = Math.max(max, cur);
    } else {
      cur = 1;
    }
  }
  return Math.max(max, getCurrentStreak(tasks));
}

// ── Genel Özet ────────────────────────────────────────────────────────────────

export function getGeneralStats(
  exams: ExamResult[],
  tasks: Task[],
  period: 'week' | 'month' | 'all'
) {
  const filtered = filterByPeriod(tasks, period);
  const completedFiltered = filtered.filter((t) => t.completed);
  const totalStudyMinutes = completedFiltered.reduce(
    (s, t) => s + parseDuration(t.duration),
    0
  );
  return {
    totalStudyMinutes,
    totalStudyHours: Math.round((totalStudyMinutes / 60) * 10) / 10,
    highestNet: exams.length > 0 ? Math.max(...exams.map((e) => e.totalNet)) : 0,
    currentStreak: getCurrentStreak(tasks),
    recordStreak: getRecordStreak(tasks),
    completionRate:
      filtered.length > 0 ? completedFiltered.length / filtered.length : 0,
  };
}

// ── Günlük Çalışma Saatleri (bar chart) ──────────────────────────────────────

export function getDailyStudyHours(
  tasks: Task[],
  days = 7
): { date: string; label: string; hours: number; isToday: boolean }[] {
  const today = getTodayStr();
  const result: { date: string; label: string; hours: number; isToday: boolean }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const mins = tasks
      .filter((t) => (t.date ?? today) === dateStr && t.completed)
      .reduce((s, t) => s + parseDuration(t.duration), 0);
    result.push({
      date: dateStr,
      label: TR_DAY_SHORT[d.getDay()],
      hours: Math.round((mins / 60) * 10) / 10,
      isToday: dateStr === today,
    });
  }
  return result;
}

// ── Ders Dağılımı (yatay bar) ─────────────────────────────────────────────────

export function getSubjectDistribution(tasks: Task[], period: 'week' | 'month' | 'all') {
  const completed = filterByPeriod(tasks, period).filter((t) => t.completed);
  const total = completed.reduce((s, t) => s + parseDuration(t.duration), 0);
  const bySubject: Record<string, { minutes: number; color: string; name: string }> = {};

  completed.forEach((t) => {
    const key = t.subjectId ?? t.subject;
    const subj = t.subjectId ? getSubjectById(t.subjectId) : null;
    if (!bySubject[key]) {
      bySubject[key] = {
        minutes: 0,
        color: subj?.color ?? t.color,
        name: subj?.name ?? t.subject.replace(/^\S+\s/, ''), // emoji'yi kaldır
      };
    }
    bySubject[key].minutes += parseDuration(t.duration);
  });

  return Object.entries(bySubject)
    .map(([id, v]) => ({
      subjectId: id,
      subjectName: v.name,
      minutes: v.minutes,
      color: v.color,
      percent: total > 0 ? Math.round((v.minutes / total) * 100) : 0,
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

// ── Net Trend (line chart) ────────────────────────────────────────────────────

export function getNetTrend(
  exams: ExamResult[],
  examType?: 'TYT' | 'AYT'
): { label: string; value: number; date: string }[] {
  return exams
    .filter((e) => !examType || e.examType === examType)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((e, i) => ({ label: `D${i + 1}`, value: e.totalNet, date: e.date }));
}

// ── Net Karşılaştırma Tablosu (son 3 deneme) ──────────────────────────────────

export function getNetComparison(exams: ExamResult[], examType?: 'TYT' | 'AYT') {
  const sorted = exams
    .filter((e) => !examType || e.examType === examType)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
    .reverse(); // eskiden yeniye

  if (sorted.length === 0) return { exams: [], rows: [] };

  const subjects = Array.from(
    new Set(sorted.flatMap((e) => e.sections.map((s) => s.subject)))
  );

  const rows = subjects.map((subject) => ({
    subject,
    nets: sorted.map((exam) => exam.sections.find((s) => s.subject === subject)?.net ?? null),
  }));

  return { exams: sorted, rows };
}

// ── Konu Başarı Haritası ──────────────────────────────────────────────────────

export function getTopicSuccessMap(exams: ExamResult[], subjectId: string) {
  const subject = getSubjectById(subjectId);
  if (!subject) return [];

  const topicStats: Record<string, { correct: number; total: number; name: string }> = {};

  exams.forEach((exam) => {
    exam.sections
      .filter((s) => s.subject === subject.name)
      .forEach((section) => {
        section.questionResults.forEach((q) => {
          if (!q.topicId) return;
          if (!topicStats[q.topicId]) {
            topicStats[q.topicId] = { correct: 0, total: 0, name: q.topicName };
          }
          topicStats[q.topicId].total++;
          if (q.status === 'correct') topicStats[q.topicId].correct++;
        });
      });
  });

  return Object.entries(topicStats).map(([id, s]) => ({
    topicId: id,
    topicName: s.name,
    successRate: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    total: s.total,
  }));
}

// ── Aktivite Isı Haritası (7 hafta × 7 gün) ──────────────────────────────────

export function getActivityHeatmap(
  tasks: Task[]
): { intensity: number; date: string; minutes: number }[][] {
  const today = new Date();
  const todayStr = getTodayStr();
  const weeks: { intensity: number; date: string; minutes: number }[][] = [];

  for (let w = 6; w >= 0; w--) {
    const week: { intensity: number; date: string; minutes: number }[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (w * 7 + (6 - d)));
      const dateStr = date.toISOString().split('T')[0];
      const mins = tasks
        .filter((t) => (t.date ?? todayStr) === dateStr && t.completed)
        .reduce((s, t) => s + parseDuration(t.duration), 0);
      const intensity =
        mins === 0 ? 0 : mins < 30 ? 1 : mins < 60 ? 2 : mins < 120 ? 3 : mins < 180 ? 4 : 5;
      week.push({ intensity, date: dateStr, minutes: mins });
    }
    weeks.push(week);
  }
  return weeks;
}

// ── En Verimli Saatler ────────────────────────────────────────────────────────

export function getPeakStudyHours(
  tasks: Task[]
): { hour: number; minutes: number }[] {
  const hourMap: Record<number, number> = {};
  tasks.filter((t) => t.completed && t.time).forEach((t) => {
    const hour = parseInt(t.time.split(':')[0]);
    if (!isNaN(hour)) hourMap[hour] = (hourMap[hour] ?? 0) + parseDuration(t.duration);
  });
  // Sadece 6–22 arası saatleri göster
  return Array.from({ length: 17 }, (_, i) => i + 6).map((h) => ({
    hour: h,
    minutes: hourMap[h] ?? 0,
  }));
}

// ── Haftalık Karşılaştırma ────────────────────────────────────────────────────

export function getWeeklyComparison(tasks: Task[]) {
  const todayStr = getTodayStr();
  const thisWeekStart = getWeekStart(todayStr);
  const lastWeekDate = new Date(thisWeekStart);
  lastWeekDate.setDate(lastWeekDate.getDate() - 7);
  const lastWeekStart = lastWeekDate.toISOString().split('T')[0];

  const thisWeek = tasks
    .filter((t) => t.completed && (t.date ?? todayStr) >= thisWeekStart)
    .reduce((s, t) => s + parseDuration(t.duration), 0);

  const lastWeek = tasks
    .filter(
      (t) =>
        t.completed &&
        (t.date ?? todayStr) >= lastWeekStart &&
        (t.date ?? todayStr) < thisWeekStart
    )
    .reduce((s, t) => s + parseDuration(t.duration), 0);

  // Aylık ortalama (son 4 hafta)
  const monthDate = new Date();
  monthDate.setDate(monthDate.getDate() - 28);
  const monthStart = monthDate.toISOString().split('T')[0];
  const monthTotal = tasks
    .filter((t) => t.completed && (t.date ?? todayStr) >= monthStart)
    .reduce((s, t) => s + parseDuration(t.duration), 0);
  const monthlyAvg = Math.round(monthTotal / 4);

  return {
    thisWeekMinutes: thisWeek,
    lastWeekMinutes: lastWeek,
    monthlyAvgMinutes: monthlyAvg,
    diffPercent:
      lastWeek > 0 ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100) : 0,
  };
}

// ── Format Yardımcıları ────────────────────────────────────────────────────────

export function formatMinutes(min: number): string {
  if (min === 0) return '0 dk';
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} sa`;
  return `${h} sa ${m} dk`;
}
