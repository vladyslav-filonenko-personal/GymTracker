import { create } from 'zustand';

import { hashPin, keychainUtils } from 'src/shared/utils';

import type { AuthStep } from '../types';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  authStep: AuthStep;
  setAuthStep: (step: AuthStep) => void;
  setupPin: (pin: string) => Promise<boolean>;
  verifyPin: (pin: string) => Promise<boolean>;
  logout: () => void;
  initAuth: () => Promise<void>;
}

const toMessage = (e: unknown): string => (e instanceof Error ? e.message : 'Unknown error');

export const useAuthStore = create<AuthState>(set => ({
  isAuthenticated: false,
  isLoading: false,
  error: null,
  authStep: 'create',

  setAuthStep: step => set({ authStep: step }),

  initAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const existingHash = await keychainUtils.getPinHash();

      set({
        authStep: existingHash ? 'verify' : 'create',
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (e) {
      set({ authStep: 'create', isAuthenticated: false, isLoading: false, error: toMessage(e) });
    }
  },

  setupPin: async (pin: string) => {
    try {
      await keychainUtils.savePinHash(hashPin(pin));
      set({ isAuthenticated: true, error: null });

      return true;
    } catch (e) {
      set({ error: toMessage(e) });

      return false;
    }
  },

  verifyPin: async (pin: string) => {
    try {
      const storedHash = await keychainUtils.getPinHash();
      const match = storedHash !== null && hashPin(pin) === storedHash;

      if (match) {
        set({ isAuthenticated: true, error: null });
      }

      return match;
    } catch (e) {
      set({ error: toMessage(e) });

      return false;
    }
  },

  logout: () => {
    set({ isAuthenticated: false });
  },
}));
