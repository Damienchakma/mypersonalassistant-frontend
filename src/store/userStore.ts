/**
 * User Store
 * Manages user profile, preferences, and onboarding status
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface UserProfile {
    name: string;
    interests: string;
    source: string;
    language: string;
    isOnboarded: boolean;
}

interface UserState {
    profile: UserProfile;
    isHydrated: boolean;
    setProfile: (profile: Partial<UserProfile>) => void;
    completeOnboarding: () => void;
    resetOnboarding: () => void;
    setHydrated: (state: boolean) => void;
}

const DEFAULT_PROFILE: UserProfile = {
    name: '',
    interests: '',
    source: '',
    language: 'English',
    isOnboarded: false,
};

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            profile: DEFAULT_PROFILE,
            isHydrated: false,

            setProfile: (newProfile) =>
                set((state) => ({
                    profile: { ...state.profile, ...newProfile },
                })),

            setHydrated: (state) => set({ isHydrated: state }),

            completeOnboarding: () => {
                set((state) => ({
                    profile: { ...state.profile, isOnboarded: true },
                }));
                // Fallback direct storage
                AsyncStorage.setItem('HAS_COMPLETED_ONBOARDING', 'true').catch(err =>
                    console.error('Failed to save onboarding status:', err)
                );
            },

            resetOnboarding: () =>
                set(() => ({
                    profile: DEFAULT_PROFILE,
                })),
        }),
        {
            name: 'user-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({ profile: state.profile }),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated(true);
            },
        }
    )
);
