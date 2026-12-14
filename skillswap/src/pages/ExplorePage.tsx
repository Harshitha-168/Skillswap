import React, { useState } from "react";
import { LEARNING_METHODS, SKILL_CATEGORIES, SKILL_LEVELS } from "../data/sampleData";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";

export const ExplorePage: React.FC = () => {
  const { state, currentUser, navigate } = useSkillSwap();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [method, setMethod] = useState("All");

  const cards = state.users
    .filter((u) => (!currentUser || u.id !== currentUser.id) && !state.blockedUserIds.includes(u.id))
    .flatMap((member) =>
      member.teachSkills
        .filter((s) => {
          const q = query.trim().toLowerCase();
          const qHit =
            !q ||
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            member.fullName.toLowerCase().includes(q);
          const cHit = category === "All" || s.category === category;
          const lHit = level === "All" || s.level === level;
          const mHit = method === "All" || s.methods.includes(method as typeof s.methods[number]);
          return qHit && cHit && lHit && mHit;
        })
        .map((skill) => ({ member, skill }))
    );

  const content = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">Explore Skills</h2>
          <p className="text-sm text-slate-500">Search mentors and trade knowledge for free.</p>
        </div>
        {!currentUser && (
          <button
            type="button"
            onClick={() => navigate("landing")}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold"
          >
            ← Back to Landing
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skill or mentor..."
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm">
            <option value="All">All Levels</option>
            {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm">
            <option value="All">All Methods</option>
            {LEARNING_METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["All", ...SKILL_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                category === cat ? "border-primary bg-light-purple text-dark-purple" : "border-slate-200 text-slate-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ member, skill }) => (
          <div key={skill.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-full bg-light-purple px-2.5 py-1 text-dark-purple">{skill.category}</span>
                <span className="text-brand-blue">{skill.level}</span>
              </div>
              <h3 className="mt-3 text-lg font-extrabold">{skill.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{skill.description}</p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-xs font-bold text-ink">{member.fullName} • {member.location}</div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => navigate(currentUser ? "matches" : "login")}
                  className="flex-1 rounded-xl bg-primary py-2 text-xs font-bold text-white"
                >
                  Request Swap
                </button>
                <button
                  type="button"
                  onClick={() => navigate("profile", member.id)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  Profile
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return currentUser ? <AppLayout title="Explore Skills">{content}</AppLayout> : <div className="mx-auto max-w-6xl p-6">{content}</div>;
};
