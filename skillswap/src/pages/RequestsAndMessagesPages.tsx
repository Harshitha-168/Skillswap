import React, { useState } from "react";
import { useSkillSwap } from "../hooks/useSkillSwap";
import { AppLayout } from "../layouts/AppLayout";
import { uid } from "../services/storageService";
import type { RequestStatus } from "../types";
import { validateAttachmentFile } from "../utils/validation";

export const RequestsPage: React.FC = () => {
  const { state, currentUser, getUserById, updateState, showToast, evaluateBadges } = useSkillSwap();
  const [tab, setTab] = useState<"incoming" | "sent" | "accepted" | "history">("incoming");

  if (!currentUser) return null;

  const list = state.requests.filter((r) => {
    if (tab === "incoming") return r.toUserId === currentUser.id && r.status === "Pending";
    if (tab === "sent") return r.fromUserId === currentUser.id && r.status === "Pending";
    if (tab === "accepted") return (r.toUserId === currentUser.id || r.fromUserId === currentUser.id) && r.status === "Accepted";
    return (r.toUserId === currentUser.id || r.fromUserId === currentUser.id) && ["Completed", "Rejected", "Cancelled"].includes(r.status);
  });

  const setStatus = (id: string, status: RequestStatus) => {
    updateState((prev) =>
      evaluateBadges({
        ...prev,
        requests: prev.requests.map((r) => (r.id === id ? { ...r, status } : r))
      })
    );
    showToast(`Request marked ${status}.`, "success");
  };

  return (
    <AppLayout title="Exchange Requests">
      <div className="mb-4 flex flex-wrap gap-2">
        {(["incoming", "sent", "accepted", "history"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize ${
              tab === t ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No requests in this view.
          </div>
        ) : (
          list.map((req) => {
            const incoming = req.toUserId === currentUser.id;
            const partner = getUserById(incoming ? req.fromUserId : req.toUserId);
            return (
              <div key={req.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold">{partner?.fullName} <span className="ml-2 rounded-full bg-light-purple px-2.5 py-0.5 text-xs text-dark-purple">{req.status}</span></div>
                    <div className="text-xs text-slate-500">{req.offeredSkill} ↔ {req.requestedSkill}</div>
                  </div>
                  <div className="flex gap-2">
                    {req.status === "Pending" && incoming && (
                      <>
                        <button type="button" onClick={() => setStatus(req.id, "Accepted")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">Accept</button>
                        <button type="button" onClick={() => setStatus(req.id, "Rejected")} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">Reject</button>
                      </>
                    )}
                    {req.status === "Pending" && !incoming && (
                      <button type="button" onClick={() => setStatus(req.id, "Cancelled")} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">Cancel</button>
                    )}
                    {req.status === "Accepted" && (
                      <button type="button" onClick={() => setStatus(req.id, "Completed")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white">Mark Completed</button>
                    )}
                  </div>
                </div>
                <p className="mt-3 rounded-xl bg-surface p-3 text-sm text-slate-600">"{req.message}"</p>
              </div>
            );
          })
        )}
      </div>
    </AppLayout>
  );
};

export const MessagesPage: React.FC = () => {
  const { state, currentUser, getUserById, updateState, showToast } = useSkillSwap();
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState(state.conversations[0]?.id ?? "");
  const [text, setText] = useState("");

  if (!currentUser) return null;

  const visibleConvs = state.conversations.filter((c) => {
    if (state.blockedUserIds.includes(c.partnerId)) return false;
    const p = getUserById(c.partnerId);
    return !search.trim() || (p?.fullName.toLowerCase().includes(search.toLowerCase()) ?? false);
  });
  const activeConv = visibleConvs.find((c) => c.id === activeId) ?? visibleConvs[0] ?? null;

  const sendMessage = (type: "text" | "voice" | "pdf" | "document" | "video", body: string, attachment?: { name: string; size?: string; duration?: string; kind: "voice" | "document" | "pdf" | "video" }) => {
    if (!activeConv) return;
    updateState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: uid("msg"),
                  senderId: currentUser.id,
                  type,
                  text: body,
                  attachment: attachment ?? null,
                  timestamp: "Just now",
                  status: "Sent"
                }
              ]
            }
          : c
      )
    }));
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const check = validateAttachmentFile(file);
    if (!check.valid || !check.kind || !check.name) {
      showToast(check.error ?? "Invalid file.", "error");
      return;
    }
    sendMessage(check.kind, `Shared ${check.name}`, {
      name: check.name,
      size: check.size,
      kind: check.kind
    });
  };

  return (
    <AppLayout title="Messages">
      <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <strong>Offline Demo Notice:</strong> Conversations and local file attachments (PDF, Docs, Recorded Videos, Voice Notes) are simulated in your browser. Messages are not sent to external servers.
      </div>
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white md:grid-cols-[290px_1fr]" style={{ minHeight: 540 }}>
        <div className="border-r border-slate-200 p-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="mb-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="space-y-1">
            {visibleConvs.map((c) => {
              const p = getUserById(c.partnerId);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`w-full rounded-xl p-3 text-left ${activeConv?.id === c.id ? "bg-light-purple" : "hover:bg-slate-50"}`}
                >
                  <div className="text-sm font-bold">{p?.fullName}</div>
                  <div className="truncate text-xs text-slate-500">{c.skillContext}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col">
          {activeConv ? (
            <>
              <div className="border-b border-slate-200 px-5 py-3.5 font-bold">
                {getUserById(activeConv.partnerId)?.fullName}
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto bg-surface p-5">
                {activeConv.messages.map((m) => {
                  const mine = m.senderId === currentUser.id;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                      <div
                        className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                          mine ? "bg-gradient-to-r from-primary to-brand-blue text-white" : "border border-slate-200 bg-white"
                        }`}
                      >
                        <div>{m.text}</div>
                        {m.attachment && (
                          <div className="mt-2 rounded-lg bg-black/10 px-2.5 py-1.5 text-xs font-semibold">
                            {m.attachment.name} {m.attachment.size ? `(${m.attachment.size})` : ""}
                          </div>
                        )}
                      </div>
                      <span className="mt-1 text-[11px] text-slate-400">{m.timestamp} • {m.status}</span>
                    </div>
                  );
                })}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!text.trim()) return;
                  sendMessage("text", text.trim());
                  setText("");
                }}
                className="flex items-center gap-2 border-t border-slate-200 p-3"
              >
                <button
                  type="button"
                  onClick={() => sendMessage("voice", "Voice message (0:14)", { name: "Voice_Note.voice", duration: "0:14", kind: "voice" })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  Voice
                </button>
                <label className="cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
                  Attach
                  <input type="file" accept=".pdf,.doc,.docx,.txt,.md,.mp4,.webm,.mov" onChange={handleFile} className="hidden" />
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="m-auto p-6 text-sm text-slate-500">Select a conversation</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};
