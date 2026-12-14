import React from "react";
import { WeeklyHoursChart } from "../components/Charts";
import { BADGE_CATALOG } from "../data/sampleData";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";
import { computeMatches } from "../utils/matching";
import { calculateProfileCompletion } from "../utils/validation";

export const DashboardPage: React.FC = () => {
  const { state, currentUser, navigate } = useSkillSwap();
  if (!currentUser) return null;

  const completion = calculateProfileCompletion(currentUser);
  const matches = computeMatches(currentUser, state.users, state.blockedUserIds);
  const pendingReqs = state.requests.filter(
    (r) => (r.toUserId === currentUser.id || r.fromUserId === currentUser.id) && r.status === "Pending"
  );
  const upcomingSessions = state.sessions.filter((s) => s.status === "Upcoming");

  return (
    <AppLayout title="User Dashboard">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-dark-purple to-primary p-7 text-white shadow-lg">
        <div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            {currentUser.streakDays}-Day Learning Streak
          </span>
          <h2 className="mt-2 text-2xl font-extrabold">Welcome back, {currentUser.fullName.split(" ")[0]}!</h2>
          <p className="mt-1 text-sm text-purple-100">
            {pendingReqs.length} pending request(s) • {upcomingSessions.length} upcoming session(s)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate("matches")}
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-dark-purple"
          >
            Find Matches
          </button>
          <button
            type="button"
            onClick={() => navigate("my-skills")}
            className="rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-bold text-white"
          >
            + Add Skill
          </button>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <strong className="text-sm">Profile Completion: {completion}%</strong>
          <button type="button" onClick={() => navigate("profile")} className="text-xs font-bold text-primary">
            Edit Profile →
          </button>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-brand-blue"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Skills I Teach", currentUser.teachSkills.length],
          ["Skills to Learn", currentUser.learnSkills.length],
          ["Pending Requests", pendingReqs.length],
          ["Learning Points", currentUser.learningPoints]
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-2xl font-extrabold text-ink">{val}</div>
            <div className="mt-1 text-xs font-semibold text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold">Weekly Learning & Teaching Hours</h3>
          <WeeklyHoursChart hours={currentUser.weeklyHours} />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">Suggested Mutual Matches</h3>
            <button type="button" onClick={() => navigate("matches")} className="text-xs font-bold text-primary">
              View All →
            </button>
          </div>
          <div className="space-y-2.5">
            {matches.slice(0, 3).map((m) => (
              <div
                key={m.user.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
              >
                <div>
                  <div className="text-sm font-bold">
                    {m.user.fullName}{" "}
                    {m.isMutual && (
                      <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        Mutual
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    Offers {m.user.teachSkills[0]?.name} • Wants {m.user.learnSkills[0]?.name}
                  </div>
                </div>
                <span className="rounded-full bg-light-purple px-2.5 py-1 text-xs font-extrabold text-dark-purple">
                  {m.matchPercent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 font-bold">Achievement Badges</h3>
          <div className="flex flex-wrap gap-2">
            {BADGE_CATALOG.map((b) => {
              const unlocked = state.unlockedBadges.some((u) => u.badgeId === b.id);
              return (
                <span
                  key={b.id}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    unlocked ? "bg-light-purple text-dark-purple" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {b.title} {unlocked ? "✓" : ""}
                </span>
              );
            })}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 font-bold">Recent Activity</h3>
          <div className="divide-y divide-slate-100 text-sm">
            {state.activities.slice(0, 4).map((a) => (
              <div key={a.id} className="flex justify-between gap-2 py-2">
                <span>{a.text}</span>
                <span className="text-xs text-slate-400">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
