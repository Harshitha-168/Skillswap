import React, { useState } from "react";
import { BADGE_CATALOG, FAQS, LEARNING_METHODS } from "../data/sampleData";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";
import { uid } from "../services/storageService";
import type { LearningMethod, SessionStatus } from "../types";

export const SessionsPage: React.FC = () => {
  const { state, currentUser, getUserById, updateState, showToast, evaluateBadges } = useSkillSwap();
  const [tab, setTab] = useState<SessionStatus>("Upcoming");
  const [partnerId, setPartnerId] = useState(state.users[1]?.id ?? "");
  const [skill, setSkill] = useState("UI/UX Design");
  const [date, setDate] = useState("2026-12-20");
  const [time, setTime] = useState("18:00");
  const [method, setMethod] = useState<LearningMethod>("Documents");

  if (!currentUser) return null;
  const peers = state.users.filter((u) => u.id !== currentUser.id);

  const createSession = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      sessions: [
        {
          id: uid("ses"),
          partnerId,
          skill,
          role: "Learning",
          date,
          time,
          duration: "45 mins",
          method,
          notes: "Scheduled via SkillSwap",
          status: "Upcoming",
          rating: null,
          feedback: ""
        },
        ...prev.sessions
      ]
    }));
    showToast("Session scheduled!", "success");
  };

  const completeSession = (id: string) => {
    updateState((prev) =>
      evaluateBadges({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === id ? { ...s, status: "Completed", rating: 5, feedback: "Great peer session!" } : s
        )
      })
    );
    showToast("Session completed!", "success");
  };

  return (
    <AppLayout title="Learning Sessions">
      <form onSubmit={createSession} className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
          {peers.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
        </select>
        <input value={skill} onChange={(e) => setSkill(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" required />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" required />
        <select value={method} onChange={(e) => setMethod(e.target.value as LearningMethod)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
          {LEARNING_METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white">
          + Schedule Session
        </button>
      </form>

      <div className="mb-4 flex gap-2">
        {(["Upcoming", "Completed", "Cancelled"] as SessionStatus[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === t ? "bg-primary text-white" : "border border-slate-200 bg-white"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {state.sessions
          .filter((s) => s.status === tab)
          .map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-bold">{s.skill}</div>
              <div className="mt-1 text-xs text-slate-500">
                Partner: {getUserById(s.partnerId)?.fullName} • {s.date} {s.time} • {s.method}
              </div>
              {s.status === "Upcoming" && (
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => completeSession(s.id)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
                    Complete & Rate
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        sessions: prev.sessions.map((x) => (x.id === s.id ? { ...x, status: "Cancelled" } : x))
                      }))
                    }
                    className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </AppLayout>
  );
};

export const AchievementsPage: React.FC = () => {
  const { state, currentUser } = useSkillSwap();
  if (!currentUser) return null;

  return (
    <AppLayout title="Achievements">
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="text-lg font-extrabold">{currentUser.learningPoints} Learning Points</div>
        <div className="text-xs text-slate-500">Weekly Learning Streak: {currentUser.streakDays} days</div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {BADGE_CATALOG.map((b) => {
          const unlocked = state.unlockedBadges.find((u) => u.badgeId === b.id);
          return (
            <div key={b.id} className={`rounded-2xl border p-5 ${unlocked ? "border-purple-200 bg-white" : "border-slate-200 bg-slate-50 opacity-75"}`}>
              <div className="font-bold">{b.title}</div>
              <p className="mt-1 text-xs text-slate-600">{b.description}</p>
              <div className="mt-2 text-xs font-bold text-primary">
                +{b.points} pts {unlocked ? `• Earned ${unlocked.earnedAt}` : "(Locked)"}
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
};

export const SettingsPage: React.FC = () => {
  const { state, currentUser, updateState, resetDemo, getUserById, showToast } = useSkillSwap();
  if (!currentUser) return null;

  return (
    <AppLayout title="Settings & Privacy">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-bold">Privacy Controls</h3>
          <select
            value={currentUser.privacy.profileVisibility}
            onChange={(e) => {
              const val = e.target.value as typeof currentUser.privacy.profileVisibility;
              updateState((prev) => ({
                ...prev,
                users: prev.users.map((u) =>
                  u.id === currentUser.id ? { ...u, privacy: { ...u.privacy, profileVisibility: val } } : u
                )
              }));
              showToast("Visibility updated.", "success");
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="public">Public to Community</option>
            <option value="matches">Matches Only</option>
            <option value="private">Private</option>
          </select>
          <button type="button" onClick={resetDemo} className="rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-700">
            Reset Offline Demo Data
          </button>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 font-bold">Blocked Users ({state.blockedUserIds.length})</h3>
          {state.blockedUserIds.map((id) => (
            <div key={id} className="flex items-center justify-between py-2 text-sm">
              <span>{getUserById(id)?.fullName ?? id}</span>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({ ...prev, blockedUserIds: prev.blockedUserIds.filter((x) => x !== id) }))
                }
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold"
              >
                Unblock
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export const HelpSafetyPage: React.FC = () => {
  const { state, currentUser, updateState, showToast, navigate } = useSkillSwap();
  const peers = state.users.filter((u) => !currentUser || u.id !== currentUser.id);
  const [targetUserId, setTargetUserId] = useState(peers[0]?.id ?? "");
  const [reason, setReason] = useState("Requested money or paid tutoring");
  const [details, setDetails] = useState("");

  const content = (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Frequently Asked Questions</h3>
          {!currentUser && (
            <button type="button" onClick={() => navigate("landing")} className="text-xs font-bold text-primary">
              ← Home
            </button>
          )}
        </div>
        {FAQS.map((f) => (
          <div key={f.q} className="rounded-xl border border-slate-100 p-3">
            <div className="text-sm font-bold">{f.q}</div>
            <div className="mt-1 text-xs text-slate-600">{f.a}</div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateState((prev) => ({
            ...prev,
            reports: [
              { id: uid("rep"), targetUserId, reason, details, createdAt: new Date().toISOString().slice(0, 10) },
              ...prev.reports
            ]
          }));
          setDetails("");
          showToast("Report saved locally.", "success");
        }}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h3 className="font-bold">Report or Block a Member</h3>
        <select value={targetUserId} onChange={(e) => setTargetUserId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
          {peers.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
        </select>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
          <option>Requested money or paid tutoring</option>
          <option>Spam or suspicious attachment</option>
          <option>Harassment or disrespectful behavior</option>
        </select>
        <textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe the issue..." className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" rows={3} required />
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white">Submit Report</button>
          <button
            type="button"
            onClick={() => {
              updateState((prev) => ({
                ...prev,
                blockedUserIds: prev.blockedUserIds.includes(targetUserId) ? prev.blockedUserIds : [...prev.blockedUserIds, targetUserId]
              }));
              showToast("Member blocked.", "info");
            }}
            className="rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-700"
          >
            Block User
          </button>
        </div>
      </form>
    </div>
  );

  return currentUser ? <AppLayout title="Help & Safety">{content}</AppLayout> : <div className="mx-auto max-w-5xl p-6">{content}</div>;
};
