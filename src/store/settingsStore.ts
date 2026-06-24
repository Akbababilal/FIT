import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ExamFocus = 'Sayısal' | 'Sözel' | 'Eşit Ağırlık' | 'Dil';

export type Settings = {
  name: string;
  yksDate: string;
  examFocus: ExamFocus;
  targetUniversity: string;
  targetDepartment: string;
  targetTYTNet: number;
  targetAYTNet: number;
  morningReminder: boolean;
  taskReminder: boolean;
  eveningReminder: boolean;
  streakWarning: boolean;
  quietStart: number;
  quietEnd: number;
  onboardingCompleted: boolean;
};

interface SettingsState extends Settings {
  updateProfile: (partial: Partial<Settings>) => void;
  resetOnboarding: () => void;
}

const DEFAULTS: Settings = {
  name: 'Öğrenci',
  yksDate: '2027-06-20',
  examFocus: 'Sayısal',
  targetUniversity: '',
  targetDepartment: '',
  targetTYTNet: 100,
  targetAYTNet: 75,
  morningReminder: true,
  taskReminder: true,
  eveningReminder: true,
  streakWarning: true,
  quietStart: 22,
  quietEnd: 8,
  onboardingCompleted: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      updateProfile: (partial) => set((state) => ({ ...state, ...partial })),
      resetOnboarding: () => set({ onboardingCompleted: false }),
    }),
    {
      name: 'yks-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
