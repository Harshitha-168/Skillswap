import React, { useState } from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { uid } from "../services/storageService";
import type { UserProfile } from "../types";

export const LoginPage: React.FC = () => {
  const { state, navigate, updateState, loginDemo, showToast } = useSkillSwap();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      setError("Invalid email or password. Try alex@skillswap.demo / SkillSwap123! or click Demo Login.");
      return;
    }
    updateState((prev) => ({ ...prev, currentUserId: found.id }));
    showToast(`Welcome back, ${found.fullName}!`, "success");
    navigate("dashboard");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-dark-purple to-primary p-12 text-white lg:flex">
        <div>
          <button type="button" onClick={() => navigate("landing")} className="flex items-center gap-2.5 text-left">
            <img src="/assets/icons/logo.svg" alt="SkillSwap" className="h-9 w-9" />
            <span className="text-xl font-extrabold">SkillSwap</span>
          </button>
          <h1 className="mt-12 text-4xl font-extrabold leading-tight">Welcome back to your learning circle.</h1>
        </div>
        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 text-sm">
          <div className="font-bold text-purple-200">DEMO ACCOUNT</div>
          <div className="mt-1">alex@skillswap.demo / SkillSwap123!</div>
          <p className="mt-2 text-xs text-purple-100">
            Note: Offline demo authentication uses localStorage and is not secure production authentication.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
          <button type="button" onClick={() => navigate("landing")} className="text-xs font-bold text-primary">
            ← Back to Home
          </button>
          <h2 className="mt-3 text-2xl font-extrabold">Log in to SkillSwap</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                placeholder="alex@skillswap.demo"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-16 text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-2.5 text-xs font-bold text-primary"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-primary to-brand-blue py-3 text-sm font-bold text-white"
            >
              Log In
            </button>
          </form>
          <button
            type="button"
            onClick={loginDemo}
            className="mt-3 w-full rounded-xl bg-light-purple py-2.5 text-sm font-bold text-dark-purple"
          >
            One-Click Demo Login (Alex Rivera)
          </button>
          <p className="mt-4 text-center text-xs text-slate-500">
            Need an account?{" "}
            <button type="button" onClick={() => navigate("register")} className="font-bold text-primary">
              Register free
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { state, navigate, updateState, showToast } = useSkillSwap();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [bio, setBio] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || !email.includes("@") || location.trim().length < 2 || bio.trim().length < 10) {
      setError("Please fill all fields (valid email and bio of at least 10 characters).");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPw) {
      setError("Passwords do not match.");
      return;
    }
    if (state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setError("Email already registered in demo storage.");
      return;
    }
    const newUser: UserProfile = {
      id: uid("user"),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      location: location.trim(),
      bio: bio.trim(),
      avatarColor: "#6C4CF1",
      rating: 5.0,
      completedSwaps: 0,
      learningPoints: 50,
      streakDays: 1,
      weeklyHours: [0.5, 0, 0, 0, 0, 0, 0],
      privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
      notifications: { requests: true, sessions: true, messages: true, achievements: true },
      teachSkills: [],
      learnSkills: []
    };
    updateState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id
    }));
    showToast("Demo account created! Add your skills next.", "success");
    navigate("my-skills");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <button type="button" onClick={() => navigate("landing")} className="text-xs font-bold text-primary">
          ← Back to Home
        </button>
        <h2 className="mt-3 text-2xl font-extrabold">Create Free Account</h2>
        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              required
            />
            <input
              type="text"
              placeholder="Location (City, Country)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type={showPw ? "text" : "password"}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              required
            />
            <input
              type={showPw ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              required
            />
          </div>
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="text-xs font-bold text-primary"
          >
            {showPw ? "Hide passwords" : "Show passwords"}
          </button>
          <textarea
            placeholder="Short bio: what you can teach and want to learn..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            rows={3}
            required
          />
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-primary to-brand-blue py-3 text-sm font-bold text-white"
          >
            Create Account
          </button>
        </form>
      </div>
    </div>
  );
};
