import {
  DEFAULT_ACTIVITIES,
  DEFAULT_CONVERSATIONS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_REQUESTS,
  DEFAULT_SESSIONS,
  DEFAULT_USERS
} from "../data/sampleData";
import type { SkillSwapAppState } from "../types";

const STORAGE_KEY = "skillswap_react_state_v1";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function buildInitialState(): SkillSwapAppState {
  return {
    currentUserId: null,
    users: clone(DEFAULT_USERS),
    requests: clone(DEFAULT_REQUESTS),
    conversations: clone(DEFAULT_CONVERSATIONS),
    sessions: clone(DEFAULT_SESSIONS),
    notifications: clone(DEFAULT_NOTIFICATIONS),
    activities: clone(DEFAULT_ACTIVITIES),
    unlockedBadges: [
      { badgeId: "first_exchange", earnedAt: "2026-12-06", note: "Completed Java exchange with Noah Bennett" },
      { badgeId: "knowledge_sharer", earnedAt: "2026-12-06", note: "Shared 2 skills and completed a teaching session" },
      { badgeId: "consistent_learner", earnedAt: "2026-12-12", note: "Reached a 5-day weekly learning streak" }
    ],
    blockedUserIds: [],
    reports: []
  };
}

export function loadState(): SkillSwapAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialState();
      saveState(initial);
      return initial;
    }
    return JSON.parse(raw) as SkillSwapAppState;
  } catch {
    return buildInitialState();
  }
}

export function saveState(state: SkillSwapAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful no-op if storage quota is disabled
  }
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
