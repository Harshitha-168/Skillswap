import React, { createContext, useContext, useEffect, useState } from "react";
import { BADGE_CATALOG } from "../data/sampleData";
import { buildInitialState, loadState, saveState, uid } from "../services/storageService";
import type { PageId, SkillSwapAppState, UserProfile } from "../types";
import { calculateProfileCompletion } from "../utils/validation";

interface SkillSwapContextValue {
  state: SkillSwapAppState;
  currentPage: PageId;
  currentUser: UserProfile | null;
  viewedProfileId: string | null;
  toast: { message: string; type: "info" | "success" | "error" } | null;
  navigate: (page: PageId, profileId?: string | null) => void;
  showToast: (message: string, type?: "info" | "success" | "error") => void;
  updateState: (updater: (prev: SkillSwapAppState) => SkillSwapAppState) => void;
  loginDemo: () => void;
  logout: () => void;
  resetDemo: () => void;
  getUserById: (id: string) => UserProfile | null;
  evaluateBadges: (next: SkillSwapAppState) => SkillSwapAppState;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

const PROTECTED_PAGES: PageId[] = [
  "dashboard",
  "matches",
  "my-skills",
  "requests",
  "messages",
  "sessions",
  "achievements",
  "settings"
];

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SkillSwapAppState>(() => loadState());
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    loadState().currentUserId ? "dashboard" : "landing"
  );
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "info" | "success" | "error" } | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const currentUser = state.currentUserId
    ? state.users.find((u) => u.id === state.currentUserId) ?? null
    : null;

  const showToast = (message: string, type: "info" | "success" | "error" = "info") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  };

  const navigate = (page: PageId, profileId: string | null = null) => {
    if (PROTECTED_PAGES.includes(page) && !currentUser) {
      showToast("Please log in or use Demo Login first.", "info");
      setCurrentPage("login");
      return;
    }
    setViewedProfileId(profileId);
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const updateState = (updater: (prev: SkillSwapAppState) => SkillSwapAppState) => {
    setState((prev) => updater(prev));
  };

  const evaluateBadges = (next: SkillSwapAppState): SkillSwapAppState => {
    const user = next.users.find((u) => u.id === next.currentUserId);
    if (!user) return next;
    const today = new Date().toISOString().slice(0, 10);
    const unlock = (badgeId: string, note: string) => {
      if (next.unlockedBadges.some((b) => b.badgeId === badgeId)) return;
      const meta = BADGE_CATALOG.find((b) => b.id === badgeId);
      if (!meta) return;
      next.unlockedBadges = [{ badgeId, earnedAt: today, note }, ...next.unlockedBadges];
      user.learningPoints += meta.points;
      next.activities = [{ id: uid("act"), text: `Unlocked '${meta.title}' (+${meta.points} pts)`, time: "Just now" }, ...next.activities];
    };
    if (calculateProfileCompletion(user) >= 100) unlock("profile_pioneer", "Reached 100% profile completion");
    if (next.requests.some((r) => r.status === "Completed") || next.sessions.some((s) => s.status === "Completed")) {
      unlock("first_exchange", "Completed first skill exchange");
    }
    if (user.teachSkills.length >= 2 && next.sessions.some((s) => s.status === "Completed" && s.role === "Teaching")) {
      unlock("knowledge_sharer", "Shared 2+ skills and taught a session");
    }
    return next;
  };

  const loginDemo = () => {
    const alex = state.users.find((u) => u.email === "alex@skillswap.demo") ?? state.users[0];
    setState((prev) => ({ ...prev, currentUserId: alex.id }));
    showToast(`Logged into Demo Account as ${alex.fullName}`, "success");
    setCurrentPage("dashboard");
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast("Logged out of demo session.", "info");
    setCurrentPage("landing");
  };

  const resetDemo = () => {
    const fresh = buildInitialState();
    fresh.currentUserId = "user_alex";
    setState(fresh);
    showToast("Demo data restored to defaults.", "success");
    setCurrentPage("dashboard");
  };

  const getUserById = (id: string) => state.users.find((u) => u.id === id) ?? null;

  return (
    <SkillSwapContext.Provider
      value={{
        state,
        currentPage,
        currentUser,
        viewedProfileId,
        toast,
        navigate,
        showToast,
        updateState,
        loginDemo,
        logout,
        resetDemo,
        getUserById,
        evaluateBadges
      }}
    >
      {children}
    </SkillSwapContext.Provider>
  );
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) throw new Error("useSkillSwap must be used within SkillSwapProvider");
  return ctx;
}
