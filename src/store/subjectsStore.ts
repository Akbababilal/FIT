import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUBJECTS, Subject, Topic, Book, Video } from '../constants/subjects';

interface SubjectsState {
  subjects: Subject[];
  getSubjectById: (id: string) => Subject | undefined;
  getTopicById: (subjectId: string, topicId: string) => Topic | undefined;
  toggleSubTopic: (subjectId: string, topicId: string, subTopicId: string) => void;
  getCompletionPercent: (subjectId: string) => number;
  getTopicCompletionPercent: (subjectId: string, topicId: string) => number;
  addBook: (subjectId: string, topicId: string, book: Book) => void;
  addVideo: (subjectId: string, topicId: string, video: Video) => void;
}

export const useSubjectsStore = create<SubjectsState>()(
  persist(
    (set, get) => ({
      subjects: SUBJECTS,

      getSubjectById: (id) => get().subjects.find((s) => s.id === id),

      getTopicById: (subjectId, topicId) => {
        const subject = get().subjects.find((s) => s.id === subjectId);
        return subject?.topics.find((t) => t.id === topicId);
      },

      toggleSubTopic: (subjectId, topicId, subTopicId) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : {
                  ...s,
                  topics: s.topics.map((t) =>
                    t.id !== topicId
                      ? t
                      : {
                          ...t,
                          subTopics: t.subTopics.map((st) =>
                            st.id !== subTopicId
                              ? st
                              : { ...st, completed: !st.completed }
                          ),
                        }
                  ),
                }
          ),
        })),

      getCompletionPercent: (subjectId) => {
        const subject = get().subjects.find((s) => s.id === subjectId);
        if (!subject) return 0;
        const allSubs = subject.topics.flatMap((t) => t.subTopics);
        if (allSubs.length === 0) return 0;
        const done = allSubs.filter((st) => st.completed).length;
        return Math.round((done / allSubs.length) * 100);
      },

      getTopicCompletionPercent: (subjectId, topicId) => {
        const subject = get().subjects.find((s) => s.id === subjectId);
        const topic = subject?.topics.find((t) => t.id === topicId);
        if (!topic || topic.subTopics.length === 0) return 0;
        const done = topic.subTopics.filter((st) => st.completed).length;
        return Math.round((done / topic.subTopics.length) * 100);
      },

      addBook: (subjectId, topicId, book) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : {
                  ...s,
                  topics: s.topics.map((t) =>
                    t.id !== topicId ? t : { ...t, books: [...t.books, book] }
                  ),
                }
          ),
        })),

      addVideo: (subjectId, topicId, video) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : {
                  ...s,
                  topics: s.topics.map((t) =>
                    t.id !== topicId ? t : { ...t, videos: [...t.videos, video] }
                  ),
                }
          ),
        })),
    }),
    {
      name: 'yks-subjects-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ subjects: state.subjects }),
    }
  )
);
