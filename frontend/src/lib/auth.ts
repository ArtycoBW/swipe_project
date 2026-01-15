import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useEffect, useState } from 'react';

interface User {
  id: string;
  email: string;
  name: string | null;
  avatar?: string | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setAuth: (data: { user: User; accessToken: string; refreshToken: string }) => void;
  logout: () => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setAuth: ({ user, accessToken, refreshToken }) =>
        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export const useAuth = () => {
  const store = useAuthStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Listen for storage changes (token refresh from api.ts)
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const data = localStorage.getItem('auth-storage');
        if (data) {
          const parsed = JSON.parse(data);
          const state = parsed.state;
          if (state && state.accessToken !== store.accessToken) {
            // Token was refreshed, update store
            useAuthStore.setState({
              user: state.user,
              accessToken: state.accessToken,
              refreshToken: state.refreshToken,
              isAuthenticated: state.isAuthenticated,
            });
          }
        } else if (store.isAuthenticated) {
          // Storage cleared, logout
          store.logout();
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [store.accessToken, store.isAuthenticated, store.logout]);

  const isLoading = !isClient || !store._hasHydrated;

  return {
    user: store.user,
    token: store.accessToken,
    refreshToken: store.refreshToken,
    isAuthenticated: store.isAuthenticated,
    isLoading,
    setAuth: store.setAuth,
    logout: store.logout,
  };
};
