import type {
  ExchangeRequest,
  LearningSession,
  SafetyReport,
  SkillItem,
  SkillSwapAppState,
  UserProfile
} from "../types";
import { loadState, saveState } from "./storageService";
import { getSupabaseConfig } from "./supabaseClient";

/**
 * Clean service interface supporting both Offline Demo mode (default)
 * and future Supabase backend integration (when configured via env vars).
 */
export interface SkillSwapApi {
  mode: "offline" | "supabase";
  getState: () => Promise<SkillSwapAppState>;
  saveAppState: (state: SkillSwapAppState) => Promise<void>;
  upsertSkill: (userId: string, direction: "teach" | "learn", skill: SkillItem) => Promise<void>;
  createExchangeRequest: (req: ExchangeRequest) => Promise<void>;
  createSession: (session: LearningSession) => Promise<void>;
  submitReport: (report: SafetyReport) => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
}

export const apiService: SkillSwapApi = {
  mode: getSupabaseConfig().configured ? "supabase" : "offline",
  async getState() {
    return loadState();
  },
  async saveAppState(state) {
    saveState(state);
  },
  async upsertSkill(userId, direction, skill) {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) return;
    const list = direction === "teach" ? user.teachSkills : user.learnSkills;
    const idx = list.findIndex((s) => s.id === skill.id);
    if (idx >= 0) list[idx] = skill;
    else list.push(skill);
    saveState(state);
  },
  async createExchangeRequest(req) {
    const state = loadState();
    state.requests.unshift(req);
    saveState(state);
  },
  async createSession(session) {
    const state = loadState();
    state.sessions.unshift(session);
    saveState(state);
  },
  async submitReport(report) {
    const state = loadState();
    state.reports.unshift(report);
    saveState(state);
  },
  async updateProfile(profile) {
    const state = loadState();
    const idx = state.users.findIndex((u) => u.id === profile.id);
    if (idx >= 0) {
      state.users[idx] = profile;
      saveState(state);
    }
  }
};
