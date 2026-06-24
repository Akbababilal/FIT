import Groq from 'groq-sdk';
import {
  OptikReadResult,
  AnswerKey,
  AnswerSection,
  ExamResult,
  SectionResult,
  QuestionResult,
  WeakTopic,
  TopicMap,
} from '../types/exam';

const groq = new Groq({
  apiKey: process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '',
  dangerouslyAllowBrowser: true,
});

// ── Optik Form Okuma ──────────────────────────────────────────────────────────

export async function readOpticForm(
  base64Image: string,
  examType: 'TYT' | 'AYT',
  totalQuestions: number
): Promise<OptikReadResult> {
  const prompt = `Bu bir Türk üniversite sınavı (YKS) optik cevap formu fotoğrafı.
Toplam ${totalQuestions} soru var. Sınav türü: ${examType}.

Görevin: Her sorunun işaretlenmiş cevabını oku.

KURALLAR:
- Sadece JSON döndür, başka hiçbir şey yazma
- Boş bırakılan sorular için "BOŞ" yaz
- Okunamayan sorular için "?" yaz
- Cevaplar sadece A, B, C, D, E veya BOŞ veya ? olabilir

DÖNDÜR:
{
  "answers": ["A", "C", "BOŞ", "D", "B"],
  "confidence": 0.95,
  "unreadable": [3, 7]
}

answers dizisi tam olarak ${totalQuestions} elemanlı olmalı (index 0 = soru 1).`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:image/jpeg;base64,${base64Image}` },
          },
          { type: 'text', text: prompt },
        ],
      },
    ],
    max_tokens: 2000,
    temperature: 0.1,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0].message.content ?? '{}';
  const parsed = JSON.parse(raw) as OptikReadResult;

  // Güvenlik: dizi uzunluğunu tamamla
  while (parsed.answers.length < totalQuestions) {
    parsed.answers.push('BOŞ');
  }
  parsed.answers = parsed.answers.slice(0, totalQuestions);

  return parsed;
}

// ── Konu Bulucu ───────────────────────────────────────────────────────────────

function getTopicForQuestion(qNum: number, section: AnswerSection): { topicId: string; topicName: string } {
  for (const tm of section.topicMap) {
    if (tm.questionNumbers.includes(qNum)) {
      return { topicId: tm.topicId, topicName: tm.topicName };
    }
  }
  return { topicId: '', topicName: section.subject };
}

// ── Net Hesaplama ─────────────────────────────────────────────────────────────

export function calculateResults(
  userAnswers: string[],
  answerKey: AnswerKey,
  publisher: string
): ExamResult {
  const sections: SectionResult[] = answerKey.sections.map((section) => {
    let correct = 0, wrong = 0, empty = 0;
    const questionResults: QuestionResult[] = [];

    for (let i = section.startQuestion - 1; i < section.endQuestion; i++) {
      const userAns = userAnswers[i] ?? 'BOŞ';
      const keyIndex = i - (section.startQuestion - 1);
      const correctAns = section.answers[keyIndex] ?? '?';
      const { topicId, topicName } = getTopicForQuestion(i + 1, section);

      let status: 'correct' | 'wrong' | 'empty';
      if (userAns === 'BOŞ' || userAns === '') {
        status = 'empty';
        empty++;
      } else if (userAns === correctAns) {
        status = 'correct';
        correct++;
      } else {
        status = 'wrong';
        wrong++;
      }

      questionResults.push({
        questionNumber: i + 1,
        userAnswer: userAns,
        correctAnswer: correctAns,
        status,
        topicName,
        topicId,
      });
    }

    const net = Math.round((correct - wrong * 0.25) * 100) / 100;

    return {
      subject: section.subject,
      correct,
      wrong,
      empty,
      net,
      questionCount: section.questionCount,
      questionResults,
    };
  });

  const totalNet = Math.round(sections.reduce((s, r) => s + r.net, 0) * 100) / 100;
  const totalCorrect = sections.reduce((s, r) => s + r.correct, 0);
  const totalWrong = sections.reduce((s, r) => s + r.wrong, 0);
  const totalEmpty = sections.reduce((s, r) => s + r.empty, 0);

  return {
    id: Date.now().toString(),
    examType: answerKey.examType,
    publisher,
    date: new Date().toISOString(),
    totalNet,
    totalCorrect,
    totalWrong,
    totalEmpty,
    totalQuestions: userAnswers.length,
    sections,
    weakTopics: findWeakTopics(sections),
    strongTopics: findStrongTopics(sections),
  };
}

// ── Zayıf Konu Analizi ────────────────────────────────────────────────────────

function findWeakTopics(sections: SectionResult[]): WeakTopic[] {
  const map: Record<string, WeakTopic> = {};

  sections.forEach((section) => {
    section.questionResults
      .filter((q) => q.status === 'wrong' || q.status === 'empty')
      .forEach((q) => {
        if (!q.topicId) return;
        if (!map[q.topicId]) {
          map[q.topicId] = {
            topicId: q.topicId,
            topicName: q.topicName,
            subject: section.subject,
            count: 0,
            questionNumbers: [],
          };
        }
        map[q.topicId].count++;
        map[q.topicId].questionNumbers.push(q.questionNumber);
      });
  });

  return Object.values(map)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function findStrongTopics(sections: SectionResult[]): string[] {
  const map: Record<string, { correct: number; total: number; name: string }> = {};

  sections.forEach((section) => {
    section.questionResults.forEach((q) => {
      if (!q.topicId) return;
      if (!map[q.topicId]) map[q.topicId] = { correct: 0, total: 0, name: q.topicName };
      map[q.topicId].total++;
      if (q.status === 'correct') map[q.topicId].correct++;
    });
  });

  return Object.values(map)
    .filter((t) => t.total >= 2 && t.correct / t.total >= 0.8)
    .sort((a, b) => b.correct / b.total - a.correct / a.total)
    .slice(0, 4)
    .map((t) => t.name);
}

// ── AI Yorum Üreteci (local, API çağrısı yok) ─────────────────────────────────

export function generateComment(weakTopics: WeakTopic[]): string {
  if (weakTopics.length === 0) return 'Tebrikler! Belirgin bir zayıf konun görünmüyor. Mevcut tempoyu koru!';

  const top = weakTopics[0];
  const second = weakTopics[1];

  let comment = `${top.subject}'den ${top.count} hata yaptın; özellikle ${top.topicName} konusunu önceliklendir.`;

  if (second) {
    comment += ` ${second.topicName} da dikkat gerektiriyor (${second.count} hata).`;
  }

  if (weakTopics.length >= 3) {
    const subjects = [...new Set(weakTopics.map((t) => t.subject))];
    if (subjects.length === 1) {
      comment += ` ${subjects[0]} genelinde tutarlılık sağlamaya çalış.`;
    } else {
      comment += ` Birden fazla derste dağılma var — her derse günlük küçük tekrar ekle.`;
    }
  }

  return comment;
}
