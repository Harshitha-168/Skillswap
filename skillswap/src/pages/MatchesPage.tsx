import React, { useState } from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";
import { uid } from "../services/storageService";
import { computeMatches } from "../utils/matching";

export const MatchesPage: React.FC = () => {
  const { state, currentUser, navigate, updateState, showToast } = useSkillSwap();
  const [onlyMutual, setOnlyMutual] = useState(false);

  if (!currentUser) return null;
  const matches = computeMatches(currentUser, state.users, state.blockedUserIds);
  const shown = onlyMutual ? matches.filter((m) => m.isMutual) : matches;

  const sendQuickRequest = (partnerId: string, offeredSkill: string, requestedSkill: string) => {
    updateState((prev) => ({
      ...prev,
      requests: [
        {
          id: uid("req"),
          fromUserId: currentUser.id,
          toUserId: partnerId,
          offeredSkill,
          requestedSkill,
          message: `Hi! Would love to trade ${offeredSkill} for ${requestedSkill}.`,
          status: "Pending",
          createdAt: new Date().toISOString()
        },
        ...prev.requests
      ]
    }));
    showToast("Exchange request sent!", "success");
    navigate("requests");
  };

  return (
    <AppLayout title="Find Skill Matches">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">Smart Skill Matches</h2>
          <p className="text-sm text-slate-500">Pairs your offered and wanted skills to identify mutual exchanges.</p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setOnlyMutual(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${!onlyMutual ? "bg-primary text-white" : "text-slate-600"}`}
          >
            All ({matches.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyMutual(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${onlyMutual ? "bg-primary text-white" : "text-slate-600"}`}
          >
            Mutual ({matches.filter((m) => m.isMutual).length})
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((m) => {
          const offered = m.iTeachThem[0]?.mySkill.name ?? currentUser.teachSkills[0]?.name ?? "Skill";
          const wanted = m.theyTeachMe[0]?.candidateSkill.name ?? m.user.teachSkills[0]?.name ?? "Skill";
          return (
            <div key={m.user.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-base">{m.user.fullName}</strong>
                    {m.isMutual && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        Mutual Match
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{m.user.location} • ★ {m.user.rating}</div>
                </div>
                <span className="rounded-full bg-light-purple px-3 py-1 text-sm font-extrabold text-dark-purple">
                  {m.matchPercent}%
                </span>
              </div>
              <p className="mt-2.5 text-sm text-slate-600">{m.user.bio}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-xl bg-light-purple p-3">
                  <div className="font-bold text-dark-purple">OFFERS</div>
                  {m.user.teachSkills.map((s) => (
                    <div key={s.id} className="mt-1">{s.name} ({s.level})</div>
                  ))}
                </div>
                <div className="rounded-xl bg-blue-50 p-3">
                  <div className="font-bold text-blue-700">WANTS</div>
                  {m.user.learnSkills.map((s) => (
                    <div key={s.id} className="mt-1">{s.name} ({s.level})</div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => sendQuickRequest(m.user.id, offered, wanted)}
                  className="flex-1 rounded-xl bg-primary py-2 text-xs font-bold text-white"
                >
                  Send Request
                </button>
                <button
                  type="button"
                  onClick={() => navigate("profile", m.user.id)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold"
                >
                  Profile
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
};
