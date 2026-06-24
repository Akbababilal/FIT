import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExamResult, AnswerKey, WeakTopic } from '../types/exam';
import { BUILTIN_ANSWER_KEYS } from '../constants/answerKeys';

interface ExamState {
  exams: ExamResult[];
  answerKeys: AnswerKey[];
  addExam: (exam: ExamResult) => void;
  removeExam: (id: string) => void;
  addAnswerKey: (key: AnswerKey) => void;
  getExamById: (id: string) => ExamResult | undefined;
  getLatestExams: (count: number) => ExamResult[];
  getNetTrend: () => number[];
  getWeakTopicsOverall: () => WeakTopic[];
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      exams: [],
      answerKeys: BUILTIN_ANSWER_KEYS,

      addExam: (exam) =>
        set((state) => ({ exams: [exam, ...state.exams] })),

      removeExam: (id) =>
        set((state) => ({ exams: state.exams.filter((e) => e.id !== id) })),

      addAnswerKey: (key) =>
        set((state) => ({ answerKeys: [...state.answerKeys, key] })),

      getExamById: (id) => get().exams.find((e) => e.id === id),

      getLatestExams: (count) => get().exams.slice(0, count),

      getNetTrend: () => get().exams.slice(0, 8).reverse().map((e) => e.totalNet),

      getWeakTopicsOverall: () => {
        const map: Record<string, WeakTopic> = {};
        get().exams.forEach((exam) => {
          exam.weakTopics.forEach((wt) => {
            if (!map[wt.topicId]) {
              map[wt.topicId] = { ...wt, count: 0, questionNumbers: [] };
            }
            map[wt.topicId].count += wt.count;
          });
        });
        return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 6);
      },
    }),
    {
      name: 'yks-exams-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ exams: state.exams, answerKeys: state.answerKeys }),
    }
  )
);
