import { SUBJECTS } from '../constants/subjects';
import { WeakTopic } from '../types/exam';

export type BreakRule = 'none' | '45-10' | '60-15' | '90-20';

export type GeneratorInput = {
  totalMinutes: number;
  selectedSubjects: string[];
  startTime: string;
  breakRule: BreakRule;
  weakSubjectIds: string[];
};

export type GeneratedTask = {
  time: string;
  subject: string;
  duration: string;
  source: string;
  color: string;
  isBreak: boolean;
  subjectId?: string;
};

function parseBreakRule(rule: BreakRule): [number, number] {
  if (rule === '45-10') return [45, 10];
  if (rule === '60-15') return [60, 15];
  if (rule === '90-20') return [90, 20];
  return [Infinity, 0];
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Examstore'daki weakTopics listesinden subject ID'leri çıkarır
export function getWeakSubjectIds(weakTopics: WeakTopic[]): string[] {
  const ids = new Set<string>();
  for (const wt of weakTopics) {
    const subject = SUBJECTS.find(s => s.topics.some(t => t.id === wt.topicId));
    if (subject) ids.add(subject.id);
  }
  return Array.from(ids);
}

export function generateSchedule(input: GeneratorInput): GeneratedTask[] {
  const { totalMinutes, selectedSubjects, startTime, breakRule, weakSubjectIds } = input;
  if (selectedSubjects.length === 0) return [];

  const [breakInterval, breakDuration] = parseBreakRule(breakRule);

  // Toplam ders süresini hesapla (mola sürelerini düş)
  let studyTime: number;
  if (breakInterval === Infinity || breakDuration === 0) {
    studyTime = totalMinutes;
  } else {
    const cycleLen = breakInterval + breakDuration;
    const fullCycles = Math.floor(totalMinutes / cycleLen);
    const remainder = totalMinutes % cycleLen;
    const extraBreak = remainder > breakInterval ? breakDuration : 0;
    studyTime = totalMinutes - fullCycles * breakDuration - extraBreak;
  }

  // Her derse ağırlık ata — zayıf derslere %20 fazla
  const subjectWeights = selectedSubjects.map(id => ({
    id,
    weight: weakSubjectIds.includes(id) ? 1.2 : 1.0,
  }));
  const totalWeight = subjectWeights.reduce((sum, x) => sum + x.weight, 0);

  // Her derse düşen süreyi hesapla (5 dk'ya yuvarla, min 15 dk)
  let subjectMins = subjectWeights.map(({ id, weight }) => ({
    id,
    minutes: Math.max(15, Math.round((weight / totalWeight) * studyTime / 5) * 5),
  }));

  // Yuvarlama farkını ilk derse ekle
  const totalAlloc = subjectMins.reduce((s, x) => s + x.minutes, 0);
  const diff = studyTime - totalAlloc;
  if (diff !== 0 && subjectMins.length > 0) {
    subjectMins[0].minutes = Math.max(15, subjectMins[0].minutes + diff);
  }

  // Zaman çizelgesini oluştur
  const tasks: GeneratedTask[] = [];
  let currentMinute = timeToMinutes(startTime);
  let studyAccum = 0;

  for (const { id, minutes } of subjectMins) {
    const subject = SUBJECTS.find(s => s.id === id);
    if (!subject || minutes <= 0) continue;

    let remaining = minutes;

    while (remaining > 0) {
      // Mola zamanı geldiyse ekle
      if (breakInterval !== Infinity && studyAccum > 0 && studyAccum >= breakInterval) {
        tasks.push({
          time: minutesToTime(currentMinute),
          subject: 'Mola',
          duration: `${breakDuration} dk`,
          source: 'Dinlenme',
          color: '#F3F4F6',
          isBreak: true,
        });
        currentMinute += breakDuration;
        studyAccum = 0;
      }

      const toStudy =
        breakInterval !== Infinity
          ? Math.min(remaining, breakInterval - studyAccum)
          : remaining;

      tasks.push({
        time: minutesToTime(currentMinute),
        subject: `${subject.emoji} ${subject.name}`,
        duration: `${toStudy} dk`,
        source: 'Akıllı Program',
        color: subject.color,
        isBreak: false,
        subjectId: id,
      });

      currentMinute += toStudy;
      studyAccum += toStudy;
      remaining -= toStudy;
    }
  }

  return tasks;
}
