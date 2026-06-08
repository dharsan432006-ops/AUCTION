import { create } from "zustand";

interface UserProfile {
  id: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
  isAdmin: boolean;
}

interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isGuest: boolean;
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setGuest: (guest: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isGuest: false,
  setUser: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  setGuest: (isGuest) => set({ isGuest }),
  logout: () => set({ user: null, isGuest: false, isLoading: false }),
}));
