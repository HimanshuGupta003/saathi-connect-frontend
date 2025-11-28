import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
    persist(
        (set) => ({
        user: null,
        token: null,
        isAuthenticated: false,

        // Action to set user and token upon successful login
        login: (userData, authToken) => {
            set({ user: userData, token: authToken, isAuthenticated: true });
        },

        setToken: (authToken) => {
            set({ token: authToken });
        },

        // Action to clear session on logout
        logout: () => {
            set({ user: null, token: null, isAuthenticated: false });
        },
        }),
        {
        name: 'admin-auth-storage', // A unique name for the item in localStorage
        }
    )
);