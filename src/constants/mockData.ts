import { Colors } from './colors';

export const EXAM_HISTORY = [
  { id: '1', date: '10 Haz', net: 72.5, correct: 82, wrong: 18, empty: 20 },
  { id: '2', date: '17 Haz', net: 78.0, correct: 88, wrong: 14, empty: 18 },
  { id: '3', date: '24 Haz', net: 81.25, correct: 91, wrong: 13, empty: 16 },
  { id: '4', date: '01 Haz', net: 84.0, correct: 93, wrong: 12, empty: 15 },
  { id: '5', date: '08 Haz', net: 87.5, correct: 95, wrong: 15, empty: 10 },
];

export const LATEST_EXAM = {
  net: 87.5,
  correct: 95,
  wrong: 15,
  empty: 10,
  date: '08 Haziran 2026',
};

export interface Task {
  id: string;
  time: string;
  subject: string;
  duration: string;
  source: string;
  color: string;
  completed: boolean;
  date?: string;       // "2026-06-23" — Faz 4+
  subjectId?: string;  // "mat-tyt"    — Faz 5
}

export const TODAY_TASKS: Task[] = [
  {
    id: '1',
    time: '09:00',
    subject: 'Matematik',
    duration: '90 dk',
    source: 'Hız ve Hareket Kitabı',
    color: Colors.math,
    completed: true,
  },
  {
    id: '2',
    time: '10:45',
    subject: 'Türkçe',
    duration: '60 dk',
    source: 'Paragraf Soru Bankası',
    color: Colors.turkish,
    completed: true,
  },
  {
    id: '3',
    time: '12:30',
    subject: 'Fizik',
    duration: '75 dk',
    source: 'Elektrik ve Manyetizma',
    color: Colors.physics,
    completed: false,
  },
  {
    id: '4',
    time: '14:30',
    subject: 'Kimya',
    duration: '60 dk',
    source: 'Organik Kimya Özet',
    color: Colors.chemistry,
    completed: false,
  },
  {
    id: '5',
    time: '16:00',
    subject: 'Biyoloji',
    duration: '45 dk',
    source: 'Hücre Bölünmesi Konu Testi',
    color: Colors.biology,
    completed: false,
  },
  {
    id: '6',
    time: '17:00',
    subject: 'İngilizce',
    duration: '30 dk',
    source: 'YDS Kelime Listesi',
    color: Colors.english,
    completed: false,
  },
];

export const WEEKLY_QUESTIONS = [
  { day: 'Pzt', count: 85 },
  { day: 'Sal', count: 120 },
  { day: 'Çar', count: 95 },
  { day: 'Per', count: 140 },
  { day: 'Cum', count: 110 },
  { day: 'Cmt', count: 160 },
  { day: 'Paz', count: 75 },
];

export const NET_RATES = [
  { subject: 'Matematik', rate: 72, color: Colors.math },
  { subject: 'Fizik', rate: 65, color: Colors.physics },
  { subject: 'Kimya', rate: 58, color: Colors.chemistry },
  { subject: 'Biyoloji', rate: 80, color: Colors.biology },
  { subject: 'Türkçe', rate: 88, color: Colors.turkish },
  { subject: 'Tarih', rate: 70, color: Colors.history },
  { subject: 'Coğrafya', rate: 75, color: Colors.geography },
  { subject: 'İngilizce', rate: 45, color: Colors.english },
];

export const STRONG_TOPICS = [
  'Paragraf Analizi',
  'Türev',
  'Osmanlı Tarihi',
  'Hücre Bölünmesi',
];

export const WEAK_TOPICS = [
  'İngilizce Deyimler',
  'Elektrik Devreleri',
  'Organik Kimya',
  'Küresel İklim',
];
