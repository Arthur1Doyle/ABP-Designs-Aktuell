import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { apiRequest, ApiError, configureApiAuth } from '../lib/apiClient';

export interface User {
  email: string;
  username: string;
  full_name: string;
  preferred_gender: 'male' | 'female';
  id?: string;
  avatar?: string;
}

interface RegistrationData {
  email: string;
  username: string;
  password: string;
  full_name: string;
  preferred_gender: 'male' | 'female';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

interface AuthResponse {
  access_token: string;
  user: User;
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user.email === 'string' &&
    user.email.length > 0 &&
    typeof user.username === 'string' &&
    user.username.length > 0 &&
    typeof user.full_name === 'string' &&
    user.full_name.length > 0 &&
    (user.preferred_gender === 'male' || user.preferred_gender === 'female')
  );
}

function parseAuthResponse(value: unknown): AuthResponse {
  if (typeof value !== 'object' || value === null) {
    throw new Error('The server returned an invalid authentication response.');
  }

  const response = value as Record<string, unknown>;
  if (
    typeof response.access_token !== 'string' ||
    !response.access_token ||
    !isUser(response.user)
  ) {
    throw new Error('The server returned an invalid authentication response.');
  }

  return { access_token: response.access_token, user: response.user };
}

async function readStoredToken() {
  return Platform.OS === 'web' ? null : SecureStore.getItemAsync('access_token');
}

async function storeToken(token: string) {
  if (Platform.OS !== 'web') {
    await SecureStore.setItemAsync('access_token', token);
  }
}

async function removeStoredToken() {
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync('access_token');
  }
}

async function verifyToken(token: string) {
  const user: unknown = await apiRequest('/api/auth/me', { token });
  if (!isUser(user)) {
    throw new Error('The server returned an invalid user profile.');
  }
  return user;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await apiRequest<unknown>('/api/auth/login', {
        method: 'POST',
        authenticate: false,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const auth = parseAuthResponse(response);
      const user = await verifyToken(auth.access_token);
      await storeToken(auth.access_token);
      set({
        user,
        token: auth.access_token,
        isAuthenticated: true,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const response = await apiRequest<unknown>('/api/auth/register', {
        method: 'POST',
        authenticate: false,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const auth = parseAuthResponse(response);
      const user = await verifyToken(auth.access_token);
      await storeToken(auth.access_token);
      set({
        user,
        token: auth.access_token,
        isAuthenticated: true,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ user: null, token: null, isAuthenticated: false });
    await removeStoredToken();
  },

  checkAuthStatus: async () => {
    set({ isLoading: true });
    try {
      const token = await readStoredToken();
      if (!token) {
        set({ user: null, token: null, isAuthenticated: false });
        return;
      }

      const user = await verifyToken(token);
      set({ user, token, isAuthenticated: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return;
      }
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

configureApiAuth(
  () => useAuthStore.getState().token,
  () => useAuthStore.getState().logout()
);
