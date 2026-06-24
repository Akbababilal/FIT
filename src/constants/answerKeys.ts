import { AnswerKey, AnswerSection } from '../types/exam';

// ── TYT Soru Dağılımı ────────────────────────────────────────────────────────
// Türkçe:   1-40  (40 soru)
// Sosyal:  41-60  (20 soru) — Tarih:41-47, Coğrafya:48-53, Felsefe:54-57, Din:58-60
// Matematik: 61-100 (40 soru)
// Fen:    101-120  (20 soru) — Fizik:101-107, Kimya:108-114, Biyoloji:115-120

const OPTS = ['A', 'B', 'C', 'D', 'E'];
const rand = () => OPTS[Math.floor(Math.random() * 5)];
const fill = (n: number) => Array.from({ length: n }, rand);

const TYT_TURKCE: AnswerSection = {
  subject: 'Türkçe',
  startQuestion: 1,
  endQuestion: 40,
  questionCount: 40,
  answers: ['B','A','C','D','A','B','E','C','A','D','B','A','C','E','D','A','B','C','D','E','A','B','C','A','D','B','E','C','A','D','B','C','E','A','D','B','A','C','D','E'],
  topicMap: [
    { questionNumbers: [1,2,3,4,5,6,7,8], topicId: 'turkce-t1', topicName: 'Sözcükte Anlam' },
    { questionNumbers: [9,10,11,12,13,14], topicId: 'turkce-t2', topicName: 'Cümlede Anlam' },
    { questionNumbers: [15,16,17,18,19,20,21,22,23,24,25], topicId: 'turkce-t3', topicName: 'Paragraf' },
    { questionNumbers: [26,27,28,29,30,31], topicId: 'turkce-t4', topicName: 'Dil Bilgisi' },
    { questionNumbers: [32,33], topicId: 'turkce-t6', topicName: 'Yazım Kuralları' },
    { questionNumbers: [34,35], topicId: 'turkce-t7', topicName: 'Noktalama İşaretleri' },
    { questionNumbers: [36,37], topicId: 'turkce-t8', topicName: 'Anlatım Bozuklukları' },
    { questionNumbers: [38,39,40], topicId: 'turkce-t9', topicName: 'Edebi Türler' },
  ],
};

const TYT_SOSYAL: AnswerSection = {
  subject: 'Sosyal Bilimler',
  startQuestion: 41,
  endQuestion: 60,
  questionCount: 20,
  answers: ['C','A','D','B','E','A','C','D','B','A','E','C','B','D','A','C','E','B','D','A'],
  topicMap: [
    { questionNumbers: [41,42,43,44,45,46,47], topicId: 'tarih-t2', topicName: 'Tarih' },
    { questionNumbers: [48,49,50,51,52,53], topicId: 'cografya-t1', topicName: 'Coğrafya' },
    { questionNumbers: [54,55,56,57], topicId: 'felsefe-t1', topicName: 'Felsefe' },
    { questionNumbers: [58,59,60], topicId: 'felsefe-t8', topicName: 'Din Kültürü' },
  ],
};

const TYT_MATEMATIK: AnswerSection = {
  subject: 'Matematik',
  startQuestion: 61,
  endQuestion: 100,
  questionCount: 40,
  answers: ['A','D','C','B','E','A','B','D','C','E','A','B','C','D','A','E','B','C','A','D','E','A','B','C','D','A','E','C','B','D','A','C','E','B','D','A','C','B','E','D'],
  topicMap: [
    { questionNumbers: [61,62,63,64,65], topicId: 'mat-tyt-t1', topicName: 'Temel Kavramlar' },
    { questionNumbers: [66,67,68], topicId: 'mat-tyt-t3', topicName: 'Bölünebilme' },
    { questionNumbers: [69,70,71], topicId: 'mat-tyt-t4', topicName: 'EBOB-EKOK' },
    { questionNumbers: [72,73,74,75], topicId: 'mat-tyt-t5', topicName: 'Kesirli Sayılar' },
    { questionNumbers: [76,77,78], topicId: 'mat-tyt-t9', topicName: 'Üslü Sayılar' },
    { questionNumbers: [79,80,81], topicId: 'mat-tyt-t10', topicName: 'Köklü Sayılar' },
    { questionNumbers: [82,83,84,85], topicId: 'mat-tyt-t12', topicName: 'Oran Orantı' },
    { questionNumbers: [86,87,88,89,90], topicId: 'mat-tyt-t14', topicName: 'Problemler' },
    { questionNumbers: [91,92,93], topicId: 'mat-tyt-t15', topicName: 'Kümeler' },
    { questionNumbers: [94,95,96], topicId: 'mat-tyt-t16', topicName: 'Fonksiyonlar' },
    { questionNumbers: [97,98,99,100], topicId: 'mat-tyt-t18', topicName: '2. Derece Denklemler' },
  ],
};

const TYT_FEN: AnswerSection = {
  subject: 'Fen Bilimleri',
  startQuestion: 101,
  endQuestion: 120,
  questionCount: 20,
  answers: ['D','A','C','B','E','A','D','C','B','E','A','D','B','C','E','A','B','C','D','E'],
  topicMap: [
    { questionNumbers: [101,102,103,104,105,106,107], topicId: 'fizik-t3', topicName: 'Hareket' },
    { questionNumbers: [108,109,110,111,112,113,114], topicId: 'kimya-t4', topicName: 'Mol Kavramı' },
    { questionNumbers: [115,116,117,118,119,120], topicId: 'biyo-t1', topicName: 'Hücre' },
  ],
};

export const KARAAGAC_TYT_MOCK: AnswerKey = {
  id: 'karaagac-tyt-mock',
  publisher: 'Karaağaç',
  examType: 'TYT',
  date: '2026-06-23',
  sections: [TYT_TURKCE, TYT_SOSYAL, TYT_MATEMATIK, TYT_FEN],
};

export const PUBLISHERS = ['Karaağaç', 'Benim Hocam', 'Supara', 'FDD', 'Dijital', 'Manuel'];

export const BUILTIN_ANSWER_KEYS: AnswerKey[] = [KARAAGAC_TYT_MOCK];
