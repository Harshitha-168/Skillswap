import React, { useState } from "react";
import { Modal } from "../components/Modal";
import { LEARNING_METHODS, SKILL_CATEGORIES, SKILL_LEVELS } from "../data/sampleData";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";
import { uid } from "../services/storageService";
import type { LearningMethod, SkillItem, SkillLevel } from "../types";
import { calculateProfileCompletion, getInitials } from "../utils/validation";

export const ProfilePage: React.FC = () => {
  const { currentUser, viewedProfileId, getUserById, updateState, showToast, navigate, evaluateBadges } = useSkillSwap();
  const person = (viewedProfileId ? getUserById(viewedProfileId) : null) ?? currentUser;

  const [fullName, setFullName] = useState(person?.fullName ?? "");
  const [location, setLocation] = useState(person?.location ?? "");
  const [bio, setBio] = useState(person?.bio ?? "");

  if (!person) return null;
  const isOwn = currentUser?.id === person.id;
  const completion = calculateProfileCompletion(person);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    updateState((prev) =>
      evaluateBadges({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, fullName, location, bio } : u))
      })
    );
    showToast("Profile updated!", "success");
  };

  return (
    <AppLayout title={isOwn ? "User Profile" : person.fullName}>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
              style={{ background: person.avatarColor }}
            >
              {getInitials(person.fullName)}
            </div>
            <div>
              <h2 className="text-xl font-extrabold">{person.fullName}</h2>
              <p className="text-sm text-slate-500">{person.location} • ★ {person.rating}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-700">{person.bio}</p>

          {isOwn ? (
            <form onSubmit={saveProfile} className="mt-6 space-y-3 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-primary">Profile Completion: {completion}%</div>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" rows={3} required />
              <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white">
                Save Profile
              </button>
            </form>
          ) : (
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => navigate("matches")}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white"
              >
                Send Exchange Request
              </button>
              <button
                type="button"
                onClick={() => navigate("help-safety")}
                className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600"
              >
                Report / Block
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 font-bold">Skills Offered</h3>
            <div className="space-y-2">
              {person.teachSkills.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-100 p-3 text-sm">
                  <div className="font-bold">{s.name} • {s.level}</div>
                  <div className="text-xs text-slate-500">{s.description}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 font-bold">Skills Wanted</h3>
            <div className="space-y-2">
              {person.learnSkills.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-100 p-3 text-sm">
                  <div className="font-bold">{s.name} • {s.level}</div>
                  <div className="text-xs text-slate-500">{s.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export const MySkillsPage: React.FC = () => {
  const { currentUser, updateState, showToast, evaluateBadges } = useSkillSwap();
  const [modalOpen, setModalOpen] = useState(false);
  const [kind, setKind] = useState<"teach" | "learn">("teach");
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>("Intermediate");
  const [description, setDescription] = useState("");
  const [methods, setMethods] = useState<LearningMethod[]>(["Documents", "Text"]);

  if (!currentUser) return null;

  const openAdd = (dir: "teach" | "learn") => {
    setKind(dir);
    setEditId(null);
    setName("");
    setCategory(SKILL_CATEGORIES[0]);
    setLevel("Intermediate");
    setDescription("");
    setMethods(["Documents", "Text"]);
    setModalOpen(true);
  };

  const openEdit = (dir: "teach" | "learn", skill: SkillItem) => {
    setKind(dir);
    setEditId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setLevel(skill.level);
    setDescription(skill.description);
    setMethods(skill.methods);
    setModalOpen(true);
  };

  const saveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const item: SkillItem = {
      id: editId ?? uid("sk"),
      name: name.trim(),
      category,
      level,
      description: description.trim(),
      methods: methods.length ? methods : ["Text"]
    };
    updateState((prev) => {
      const next = {
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== currentUser.id) return u;
          const list = kind === "teach" ? u.teachSkills : u.learnSkills;
          const updated = editId
            ? list.map((s) => (s.id === editId ? item : s))
            : [...list, item];
          return kind === "teach" ? { ...u, teachSkills: updated } : { ...u, learnSkills: updated };
        })
      };
      return evaluateBadges(next);
    });
    setModalOpen(false);
    showToast(editId ? "Skill updated!" : "Skill added!", "success");
  };

  const deleteSkill = (dir: "teach" | "learn", id: string) => {
    updateState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        return dir === "teach"
          ? { ...u, teachSkills: u.teachSkills.filter((s) => s.id !== id) }
          : { ...u, learnSkills: u.learnSkills.filter((s) => s.id !== id) };
      })
    }));
    showToast("Skill removed.", "info");
  };

  const toggleMethod = (m: LearningMethod) => {
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  return (
    <AppLayout title="My Skills">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">My Skills</h2>
          <p className="text-sm text-slate-500">Add, edit, or delete skills you teach and want to learn.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => openAdd("teach")} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white">
            + Add Skill I Teach
          </button>
          <button type="button" onClick={() => openAdd("learn")} className="rounded-xl bg-light-purple px-4 py-2 text-sm font-bold text-dark-purple">
            + Add Skill to Learn
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {(
          [
            ["teach", "Skills I Teach", currentUser.teachSkills],
            ["learn", "Skills I Want to Learn", currentUser.learnSkills]
          ] as const
        ).map(([dir, heading, list]) => (
          <div key={dir} className="space-y-3">
            <h3 className="text-lg font-bold">{heading} ({list.length})</h3>
            {list.map((s) => (
              <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{s.name} <span className="ml-1 text-xs text-primary">({s.level})</span></div>
                    <p className="mt-1 text-xs text-slate-600">{s.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {s.methods.map((m) => (
                        <span key={m} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-1.5 text-xs">
                    <button type="button" onClick={() => openEdit(dir, s)} className="rounded-lg border border-slate-200 px-2.5 py-1 font-bold">Edit</button>
                    <button type="button" onClick={() => deleteSkill(dir, s.id)} className="rounded-lg border border-red-200 px-2.5 py-1 font-bold text-red-600">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editId ? "Edit" : "Add"} ${kind === "teach" ? "Teaching" : "Learning"} Skill`}>
        <form onSubmit={saveSkill} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Skill Name" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
          <div className="grid grid-cols-2 gap-3">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Skill description..." className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" rows={3} required />
          <div className="flex flex-wrap gap-3 text-xs">
            {LEARNING_METHODS.map((m) => (
              <label key={m} className="flex items-center gap-1.5 font-semibold">
                <input type="checkbox" checked={methods.includes(m)} onChange={() => toggleMethod(m)} />
                {m}
              </label>
            ))}
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white">
            Save Skill
          </button>
        </form>
      </Modal>
    </AppLayout>
  );
};
