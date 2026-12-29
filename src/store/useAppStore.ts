import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AgeGroup, AppPhase, VisualTheme } from '../data/types';
import { DEFAULT_AVATAR, type AvatarConfig } from '../data/avatar';
import { CELESTIAL_BODIES } from '../data/celestialBodies';

export const DEFAULT_KID_NAME = 'Little Explorer';

interface AppState {
  // Persisted kid profile, avatar & progress
  kidName: string;
  ageGroup: AgeGroup;
  avatar: AvatarConfig;
  theme: VisualTheme;
  preferredVoiceURI: string | null;
  visitedIds: string[];
  totalStarsBurst: number;
  totalRocksBonked: number;
  hasSeenStarTutorial: boolean;
  isMuted: boolean;
  hasCompletedOnboarding: boolean;
  lastVisitedBodyId: string;
  mapViewMode: 'line' | 'orbits';

  // Runtime navigation state
  phase: AppPhase;
  currentBodyId: string;
  travelTargetId: string | null;
  travelFromId: string | null;
  newlyUnlockedId: string | null;
  isPassportOpen: boolean;
  isDwarfDrawerOpen: boolean;
  isParentGateOpen: boolean;
  isAvatarBuilderOpen: boolean;

  // Actions
  setKidProfile: (name: string, ageGroup: AgeGroup) => void;
  setAvatar: (avatar: AvatarConfig) => void;
  setTheme: (theme: VisualTheme) => void;
  setPreferredVoiceURI: (uri: string | null) => void;
  toggleMute: () => void;
  startTourFromOnboarding: (name: string, ageGroup: AgeGroup) => void;
  flyToBody: (targetId: string, skipTransition?: boolean) => void;
  completeTravel: () => void;
  goToMap: () => void;
  setMapViewMode: (mode: 'line' | 'orbits') => void;
  recordVisit: (bodyId: string) => boolean;
  incrementStarsBurst: (count?: number) => void;
  incrementRocksBonked: (count?: number) => void;
  completeStarTutorial: () => void;
  clearNewlyUnlocked: () => void;
  setPassportOpen: (open: boolean) => void;
  setDwarfDrawerOpen: (open: boolean) => void;
  setParentGateOpen: (open: boolean) => void;
  setAvatarBuilderOpen: (open: boolean) => void;
  editProfile: () => void;
  resetAllProgress: () => void;
}

export function getDisplayKidName(kidName: string): string {
  const trimmed = kidName.trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_KID_NAME;
}

const initialPersisted = {
  kidName: '',
  ageGroup: '3' as AgeGroup,
  avatar: DEFAULT_AVATAR,
  theme: 'clay' as VisualTheme,
  preferredVoiceURI: null as string | null,
  visitedIds: [] as string[],
  totalStarsBurst: 0,
  totalRocksBonked: 0,
  hasSeenStarTutorial: false,
  isMuted: false,
  hasCompletedOnboarding: false,
  lastVisitedBodyId: 'earth',
  mapViewMode: 'line' as 'line' | 'orbits',
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialPersisted,
      phase: 'onboarding',
      currentBodyId: 'earth',
      travelTargetId: null,
      travelFromId: null,
      newlyUnlockedId: null,
      isPassportOpen: false,
      isDwarfDrawerOpen: false,
      isParentGateOpen: false,
      isAvatarBuilderOpen: false,

      setKidProfile: (name, ageGroup) =>
        set({
          kidName: name.trim().slice(0, 24),
          ageGroup,
        }),

      setAvatar: (avatar) => set({ avatar }),

      setTheme: (theme) => set({ theme }),

      setPreferredVoiceURI: (uri) => set({ preferredVoiceURI: uri }),

      toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

      startTourFromOnboarding: (name, ageGroup) =>
        set({
          kidName: name.trim().slice(0, 24),
          ageGroup,
          hasCompletedOnboarding: true,
          phase: 'map',
          isDwarfDrawerOpen: false,
          isPassportOpen: false,
          isAvatarBuilderOpen: false,
        }),

      flyToBody: (targetId, skipTransition = false) => {
        if (!CELESTIAL_BODIES[targetId]) return;
        const fromId = get().currentBodyId || get().lastVisitedBodyId || 'earth';
        set({
          isPassportOpen: false,
          isDwarfDrawerOpen: false,
          isAvatarBuilderOpen: false,
          newlyUnlockedId: null,
        });

        if (skipTransition) {
          set({
            currentBodyId: targetId,
            lastVisitedBodyId: targetId,
            travelTargetId: null,
            travelFromId: null,
            phase: 'orbit',
          });
          return;
        }

        set({
          travelFromId: fromId,
          travelTargetId: targetId,
          phase: 'travel',
        });
      },

      completeTravel: () => {
        const target = get().travelTargetId ?? get().currentBodyId ?? 'earth';
        set({
          currentBodyId: target,
          lastVisitedBodyId: target,
          travelTargetId: null,
          travelFromId: null,
          phase: 'orbit',
        });
      },

      goToMap: () =>
        set({
          phase: 'map',
          travelTargetId: null,
          travelFromId: null,
          newlyUnlockedId: null,
        }),

      setMapViewMode: (mode) => set({ mapViewMode: mode }),

      recordVisit: (bodyId) => {
        const current = get().visitedIds;
        if (current.includes(bodyId)) {
          return false;
        }
        set({
          visitedIds: [...current, bodyId],
          lastVisitedBodyId: bodyId,
          newlyUnlockedId: bodyId,
        });
        return true;
      },

      incrementStarsBurst: (count = 1) =>
        set((s) => ({ totalStarsBurst: s.totalStarsBurst + count })),

      incrementRocksBonked: (count = 1) =>
        set((s) => ({ totalRocksBonked: s.totalRocksBonked + count })),

      completeStarTutorial: () => set({ hasSeenStarTutorial: true }),

      clearNewlyUnlocked: () => set({ newlyUnlockedId: null }),

      setPassportOpen: (open) => set({ isPassportOpen: open }),

      setDwarfDrawerOpen: (open) => set({ isDwarfDrawerOpen: open }),

      setParentGateOpen: (open) => set({ isParentGateOpen: open }),

      setAvatarBuilderOpen: (open) => set({ isAvatarBuilderOpen: open }),

      editProfile: () =>
        set({
          phase: 'onboarding',
          isParentGateOpen: false,
          isPassportOpen: false,
          isDwarfDrawerOpen: false,
          isAvatarBuilderOpen: false,
        }),

      resetAllProgress: () =>
        set({
          ...initialPersisted,
          phase: 'onboarding',
          currentBodyId: 'earth',
          travelTargetId: null,
          travelFromId: null,
          newlyUnlockedId: null,
          isPassportOpen: false,
          isDwarfDrawerOpen: false,
          isParentGateOpen: false,
          isAvatarBuilderOpen: false,
        }),
    }),
    {
      name: 'tiny-astronauts-v1',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        kidName: state.kidName,
        ageGroup: state.ageGroup,
        avatar: state.avatar,
        theme: state.theme,
        preferredVoiceURI: state.preferredVoiceURI,
        visitedIds: state.visitedIds,
        totalStarsBurst: state.totalStarsBurst,
        totalRocksBonked: state.totalRocksBonked,
        hasSeenStarTutorial: state.hasSeenStarTutorial,
        isMuted: state.isMuted,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        lastVisitedBodyId: state.lastVisitedBodyId,
        mapViewMode: state.mapViewMode,
      }),
      migrate: (persistedState: unknown) => {
        const s = (persistedState as Partial<AppState>) ?? {};
        return {
          ...initialPersisted,
          ...s,
          avatar: s.avatar ?? DEFAULT_AVATAR,
          preferredVoiceURI: s.preferredVoiceURI ?? null,
          totalStarsBurst: typeof s.totalStarsBurst === 'number' ? s.totalStarsBurst : 0,
          totalRocksBonked: typeof s.totalRocksBonked === 'number' ? s.totalRocksBonked : 0,
          hasSeenStarTutorial: Boolean(s.hasSeenStarTutorial),
          mapViewMode: s.mapViewMode === 'orbits' ? 'orbits' : 'line',
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const validLast = CELESTIAL_BODIES[state.lastVisitedBodyId]
          ? state.lastVisitedBodyId
          : 'earth';
        state.lastVisitedBodyId = validLast;
        state.currentBodyId = validLast;
        state.phase = state.hasCompletedOnboarding ? 'map' : 'onboarding';
      },
    }
  )
);
