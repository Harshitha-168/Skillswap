import React from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { getInitials } from "../utils/validation";

export const LandingPage: React.FC = () => {
  const { state, currentUser, navigate, loginDemo } = useSkillSwap();

  const categories = [
    { name: "Programming", desc: "Java, React, Git, TypeScript" },
    { name: "Design", desc: "UI/UX Design, Figma Systems" },
    { name: "Languages", desc: "Spanish, Pronunciation, Writing" },
    { name: "Data & AI", desc: "Python Automation, SQL" },
    { name: "Music", desc: "Acoustic Guitar, Audio Mixing" },
    { name: "Business", desc: "Copywriting & Growth Strategy" }
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6 py-3">
          <button type="button" onClick={() => navigate("landing")} className="flex items-center gap-2.5 text-left">
            <img src="/assets/icons/logo.svg" alt="SkillSwap" className="h-9 w-9" />
            <div>
              <div className="text-lg font-extrabold leading-tight">SkillSwap</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Learn One. Teach One.
              </div>
            </div>
          </button>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#how-it-works" className="hover:text-primary">How It Works</a>
            <a href="#popular-skills" className="hover:text-primary">Popular Skills</a>
            <button type="button" onClick={() => navigate("explore")} className="hover:text-primary">Explore Skills</button>
            <button type="button" onClick={() => navigate("help-safety")} className="hover:text-primary">Safety</button>
          </nav>
          <div className="flex items-center gap-2">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate("dashboard")}
                className="rounded-xl bg-gradient-to-r from-primary to-brand-blue px-4 py-2 text-sm font-bold text-white shadow"
              >
                Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate("login")}
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-light-purple hover:text-primary"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => navigate("register")}
                  className="rounded-xl bg-gradient-to-r from-primary to-brand-blue px-4 py-2 text-sm font-bold text-white shadow"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-light-purple/60 via-surface to-white py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-light-purple px-3.5 py-1.5 text-xs font-bold text-dark-purple">
              Peer-to-Peer Skill Exchange • 100% Free
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Learn One. Teach One.{" "}
              <span className="bg-gradient-to-r from-primary to-brand-blue bg-clip-text text-transparent">
                Grow Together.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-600">
              Exchange real-world knowledge without paying money. Teach a skill you know, connect via Smart Mutual
              Matching, and learn asynchronously using text, voice notes, documents, or recorded videos.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("register")}
                className="rounded-2xl bg-gradient-to-r from-primary to-brand-blue px-6 py-3.5 text-sm font-bold text-white shadow-lg"
              >
                Get Started Free →
              </button>
              <button
                type="button"
                onClick={() => navigate("explore")}
                className="rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-ink hover:border-primary hover:bg-light-purple"
              >
                Explore Skills
              </button>
              <button
                type="button"
                onClick={loginDemo}
                className="rounded-2xl bg-light-purple px-6 py-3.5 text-sm font-bold text-dark-purple hover:bg-purple-200"
              >
                Try Demo Account
              </button>
            </div>
          </div>
          <div>
            <img
              src="/assets/icons/hero-illustration.svg"
              alt="SkillSwap Illustration"
              className="w-full rounded-3xl shadow-2xl"
            />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-primary">How It Works</div>
            <h2 className="mt-2 text-3xl font-extrabold">Four Simple Steps to Swap Skills</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1", "List Your Skills", "Share what you teach and what you want to learn."],
              ["2", "Smart Mutual Match", "Find peers with 2-way skill alignment."],
              ["3", "Exchange & Chat", "Send requests and share PDFs, voice notes, or videos."],
              ["4", "Earn Badges", "Complete sessions to build streaks and points."]
            ].map(([num, title, desc]) => (
              <div key={num} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-brand-blue font-extrabold text-white">
                  {num}
                </div>
                <h3 className="font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="popular-skills" className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-primary">Popular Skills</div>
            <h2 className="mt-2 text-3xl font-extrabold">Browse Active Skill Categories</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => navigate("explore")}
                className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-purple-300 hover:shadow-md"
              >
                <div className="font-bold text-ink">{cat.name}</div>
                <div className="mt-1 text-sm text-slate-500">{cat.desc}</div>
                <div className="mt-3 text-xs font-bold text-primary">Explore {cat.name} →</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-8 text-center text-3xl font-extrabold">Featured Community Members</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {state.users.slice(0, 3).map((m) => (
              <div key={m.id} className="rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl font-bold text-white"
                    style={{ background: m.avatarColor }}
                  >
                    {getInitials(m.fullName)}
                  </div>
                  <div>
                    <div className="font-bold">{m.fullName}</div>
                    <div className="text-xs text-slate-500">{m.location} • ★ {m.rating}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600">{m.bio}</p>
                <div className="mt-4 space-y-1 text-xs">
                  <div><span className="font-semibold text-slate-500">Teaches:</span> {m.teachSkills[0]?.name}</div>
                  <div><span className="font-semibold text-slate-500">Learns:</span> {m.learnSkills[0]?.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#17162B] py-10 text-sm text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
          <div>
            <strong className="text-white">SkillSwap</strong> — Learn One. Teach One.
          </div>
          <div className="flex gap-5 text-xs">
            <button type="button" onClick={() => navigate("explore")} className="hover:text-white">Explore</button>
            <button type="button" onClick={() => navigate("help-safety")} className="hover:text-white">Help & Safety</button>
            <button type="button" onClick={() => navigate("login")} className="hover:text-white">Login</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
