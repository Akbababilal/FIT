import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserBook, UserVideo } from '../types/userContent';

interface UserContentState {
  books: UserBook[];
  videos: UserVideo[];

  addBook: (book: Omit<UserBook, 'id' | 'addedAt'>) => void;
  updateBook: (id: string, updates: Partial<UserBook>) => void;
  deleteBook: (id: string) => void;
  updateCurrentPage: (id: string, page: number) => void;

  addVideo: (video: Omit<UserVideo, 'id' | 'addedAt'>) => void;
  updateVideo: (id: string, updates: Partial<UserVideo>) => void;
  deleteVideo: (id: string) => void;
  toggleWatched: (id: string) => void;

  getBooksBySubject: (subjectId: string) => UserBook[];
  getVideosBySubject: (subjectId: string) => UserVideo[];
  getBookProgress: (id: string) => number;
}

export const useUserContentStore = create<UserContentState>()(
  persist(
    (set, get) => ({
      books: [],
      videos: [],

      addBook: (book) =>
        set((state) => ({
          books: [
            ...state.books,
            { ...book, id: Date.now().toString(), addedAt: new Date().toISOString() },
          ],
        })),

      updateBook: (id, updates) =>
        set((state) => ({
          books: state.books.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),

      deleteBook: (id) =>
        set((state) => ({ books: state.books.filter((b) => b.id !== id) })),

      updateCurrentPage: (id, page) =>
        set((state) => ({
          books: state.books.map((b) => (b.id === id ? { ...b, currentPage: page } : b)),
        })),

      addVideo: (video) =>
        set((state) => ({
          videos: [
            ...state.videos,
            { ...video, id: Date.now().toString(), addedAt: new Date().toISOString() },
          ],
        })),

      updateVideo: (id, updates) =>
        set((state) => ({
          videos: state.videos.map((v) => (v.id === id ? { ...v, ...updates } : v)),
        })),

      deleteVideo: (id) =>
        set((state) => ({ videos: state.videos.filter((v) => v.id !== id) })),

      toggleWatched: (id) =>
        set((state) => ({
          videos: state.videos.map((v) =>
            v.id === id
              ? { ...v, watched: !v.watched, watchedAt: !v.watched ? new Date().toISOString() : undefined }
              : v
          ),
        })),

      getBooksBySubject: (subjectId) => get().books.filter((b) => b.subjectId === subjectId),

      getVideosBySubject: (subjectId) => get().videos.filter((v) => v.subjectId === subjectId),

      getBookProgress: (id) => {
        const book = get().books.find((b) => b.id === id);
        if (!book || book.totalPages === 0) return 0;
        return Math.round((book.currentPage / book.totalPages) * 100);
      },
    }),
    {
      name: 'yks-user-content-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
