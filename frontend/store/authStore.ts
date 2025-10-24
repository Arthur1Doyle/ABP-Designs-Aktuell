// authStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Hier die IP deines Servers eintragen, wie in server.py
const API_BASE_URL = 'http://192.168.178.77:8001';

interface User {
  email: string;
  username: string;
  full_name: string;
  preferred_gender: 'male' | 'female';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    username: string;
    password: string;
    full_name: string;
    preferred_gender: 'male' | 'female';
  }) => Promise<void>;
  logout: () => void;
  checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || 'Login failed');

          set({
            user: data.user,
            token: data.access_token,
            isAuthenticated: true,
            isLoading: false,
          });

          await AsyncStorage.setItem('access_token', data.access_token);
          await AsyncStorage.setItem('user', JSON.stringify(data.user));
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
          });

          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || 'Registration failed');

          set({
            user: data.user,
            token: data.access_token,
            isAuthenticated: true,
            isLoading: false,
          });

          await AsyncStorage.setItem('access_token', data.access_token);
          await AsyncStorage.setItem('user', JSON.stringify(data.user));
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ user: null, token: null, isAuthenticated: false });
        await AsyncStorage.removeItem('access_token');
        await AsyncStorage.removeItem('user');
      },

      checkAuthStatus: async () => {
        const token = await AsyncStorage.getItem('access_token');
        if (!token) return;

        try {
          const response = await fetch(`${API_BASE_URL}/api/auth/me?token=${token}`);
          if (!response.ok) {
            get().logout();
            return;
          }
          const user = await response.json();
          set({ user, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
