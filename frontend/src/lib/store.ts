import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  avatar_url?: string;
}

interface Session {
  userId: string;
  role: string;
  fullName: string;
  email: string;
  schoolId?: string;
  distributorId?: string;
  permissions: string[];
}

interface AuthState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, session: Session) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: true,
      setAuth: (user, session) =>
        set({ user, session, isAuthenticated: true, isLoading: false }),
      clearAuth: () =>
        set({ user: null, session: null, isAuthenticated: false, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'onee-auth',
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'light',
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'onee-ui',
    }
  )
);

interface ExamState {
  currentExamId: string | null;
  submissionId: string | null;
  answers: Record<string, unknown>;
  timeRemaining: number | null;
  setExam: (examId: string, submissionId: string, timeLimit?: number) => void;
  setAnswer: (questionId: string, answer: unknown) => void;
  setTimeRemaining: (time: number) => void;
  clearExam: () => void;
}

export const useExamStore = create<ExamState>()((set) => ({
  currentExamId: null,
  submissionId: null,
  answers: {},
  timeRemaining: null,
  setExam: (examId, submissionId, timeLimit) =>
    set({
      currentExamId: examId,
      submissionId,
      answers: {},
      timeRemaining: timeLimit ? timeLimit * 60 : null,
    }),
  setAnswer: (questionId, answer) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: answer },
    })),
  setTimeRemaining: (timeRemaining) => set({ timeRemaining }),
  clearExam: () =>
    set({
      currentExamId: null,
      submissionId: null,
      answers: {},
      timeRemaining: null,
    }),
}));
