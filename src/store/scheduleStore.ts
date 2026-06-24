import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TODAY_TASKS } from '../constants/mockData';
import { getTodayISO } from '../utils/dateUtils';

export interface PomodoroSession {
  subject: string;
  date: string;
  duration: number;
}

interface ScheduleState {
  tasks: Task[];
  taskHistory: Task[];
  pomodoroSessions: PomodoroSession[];
  replaceTasks: (tasks: Task[]) => void;
  toggleTask: (id: string) => void;
  addPomodoroSession: (subject: string, duration: number) => void;
  getTodayPomodoros: () => number;
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      tasks: TODAY_TASKS,
      taskHistory: [],
      pomodoroSessions: [],

      replaceTasks: (newTasks) =>
        set((state) => ({
          tasks: newTasks,
          taskHistory: [
            ...state.taskHistory,
            ...state.tasks.filter((t) => t.completed && !!t.date),
          ],
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      addPomodoroSession: (subject, duration) =>
        set((state) => ({
          pomodoroSessions: [
            ...state.pomodoroSessions,
            { subject, duration, date: getTodayISO() },
          ],
        })),

      getTodayPomodoros: () => {
        const today = getTodayISO();
        return get().pomodoroSessions.filter((s) => s.date === today).length;
      },
    }),
    {
      name: 'yks-schedule-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
