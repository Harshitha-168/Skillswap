import React, { useState } from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";
import type { PageId } from "../types";
import { getInitials } from "../utils/validation";
import {
  AwardIcon,
  BellIcon,
  BookIcon,
  CalendarIcon,
  CompassIcon,
  HomeIcon,
  MenuIcon,
  MessageIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  SwapIcon,
  UserIcon
} from "./Icons";

export const AppLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const { state, currentPage, currentUser, navigate, logout, updateState } = useSkillSwap();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const pendingIncoming = state.requests.filter(
    (r) => r.toUserId === currentUser.id && r.status === "Pending"
  ).length;
  const unreadMsgs = state.conversations.reduce((acc, c) => acc + c.unread, 0);
  const upcomingSessions = state.sessions.filter((s) => s.status === "Upcoming").length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const navItems: Array<{ id: PageId; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: "dashboard", label: "Dashboard", icon: <HomeIcon /> },
    { id: "explore", label: "Explore Skills", icon: <CompassIcon /> },
    { id: "matches", label: "Find Skill Matches", icon: <SparklesIcon /> },
    { id: "my-skills", label: "My Skills", icon: <BookIcon /> },
    { id: "requests", label: "Exchange Requests", icon: <SwapIcon />, badge: pendingIncoming },
    { id: "messages", label: "Messages", icon: <MessageIcon />, badge: unreadMsgs },
    { id: "sessions", label: "Learning Sessions", icon: <CalendarIcon />, badge: upcomingSessions },
    { id: "achievements", label: "Achievements", icon: <AwardIcon /> },
    { id: "profile", label: "User Profile", icon: <UserIcon /> },
    { id: "settings", label: "Settings", icon: <SettingsIcon /> },
    { id: "help-safety", label: "Help & Safety", icon: <ShieldIcon /> }
  ];

  return (
    <div className="flex min-h-screen bg-surface">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => navigate("landing")}
            className="flex items-center gap-2.5 text-left font-extrabold text-ink"
          >
            <img src="/assets/icons/logo.svg" alt="SkillSwap" className="h-8 w-8" />
            <div>
              <div className="text-base leading-tight">SkillSwap</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                Learn One. Teach One.
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-primary to-brand-blue text-white shadow-md"
                    : "text-slate-600 hover:bg-light-purple hover:text-dark-purple"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active ? "bg-white/25 text-white" : "bg-light-purple text-primary"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3.5">
          <div className="mb-2.5 flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white"
              style={{ background: currentUser.avatarColor }}
            >
              {getInitials(currentUser.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-ink">{currentUser.fullName}</div>
              <div className="text-xs text-slate-500">{currentUser.learningPoints} pts</div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:border-primary hover:bg-light-purple hover:text-primary"
          >
            Log Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 lg:hidden"
              aria-label="Open menu"
            >
              <MenuIcon />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-ink">{title}</h1>
              <p className="text-xs text-slate-500">Zero-money peer skill exchange</p>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("matches")}
              className="rounded-xl bg-gradient-to-r from-primary to-brand-blue px-3.5 py-2 text-xs font-bold text-white shadow"
            >
              Smart Match
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:border-primary hover:text-primary"
              aria-label="Notifications"
            >
              <BellIcon />
              {unreadNotifs > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="text-sm font-bold">Notifications</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        notifications: prev.notifications.map((n) => ({ ...n, read: true }))
                      }))
                    }
                    className="text-xs font-semibold text-primary"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {state.notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(n.targetPage);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-light-purple ${
                        n.read ? "bg-white" : "bg-light-purple/50"
                      }`}
                    >
                      <div className="text-xs font-bold text-ink">{n.title}</div>
                      <div className="mt-0.5 text-xs text-slate-500">{n.body}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
};
