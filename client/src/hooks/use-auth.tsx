import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Teacher } from '../types';

interface AuthState {
  user: User | null;
  teacher: Teacher | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User, teacher?: Teacher) => void;
  logout: () => void;
  setUser: (user: User, teacher?: Teacher) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      teacher: null,
      token: null,
      isAuthenticated: false,
      login: (token, user, teacher) =>
        set({
          token,
          user,
          teacher,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          token: null,
          user: null,
          teacher: null,
          isAuthenticated: false,
        }),
      setUser: (user, teacher) =>
        set((state) => ({
          ...state,
          user,
          teacher,
        })),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useAuth = () => {
  const store = useAuthStore();
  return store;
};
