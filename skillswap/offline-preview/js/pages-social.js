(function () {
  window.SkillSwap = window.SkillSwap || {};

  function statusBadge(status) {
    var map = {
      Pending: "badge-warning",
      Accepted: "badge-blue",
      Completed: "badge-success",
      Rejected: "badge-danger",
      Cancelled: "badge-neutral",
      Upcoming: "badge-purple"
    };
    return '<span class="badge ' + (map[status] || "badge-neutral") + '">' + window.SkillSwap.ui.esc(status) + "</span>";
  }

  function renderRequestsPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var tab = window.SkillSwap.uiState.requestsTab || "incoming";

    var incoming = state.requests.filter(function (r) { return r.toUserId === user.id && r.status === "Pending"; });
    var sent = state.requests.filter(function (r) { return r.fromUserId === user.id && r.status === "Pending"; });
    var active = state.requests.filter(function (r) { return (r.toUserId === user.id || r.fromUserId === user.id) && r.status === "Accepted"; });
    var history = state.requests.filter(function (r) { return (r.toUserId === user.id || r.fromUserId === user.id) && (r.status === "Completed" || r.status === "Rejected" || r.status === "Cancelled"); });

    var list = tab === "incoming" ? incoming : (tab === "sent" ? sent : (tab === "active" ? active : history));

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Exchange Requests</h1><p class="page-subtitle">Manage incoming invitations, active skill swaps, and completed history.</p></div>' +
      '  <button type="button" class="btn btn-primary" data-open-request="">' + ic.plus(16) + " New Exchange Request</button>" +
      "</div>" +

      '<div class="tabs mb-4">' +
      '  <button type="button" class="tab-btn ' + (tab === "incoming" ? "active" : "") + '" data-req-tab="incoming">Incoming (' + incoming.length + ")</button>" +
      '  <button type="button" class="tab-btn ' + (tab === "sent" ? "active" : "") + '" data-req-tab="sent">Sent (' + sent.length + ")</button>" +
      '  <button type="button" class="tab-btn ' + (tab === "active" ? "active" : "") + '" data-req-tab="active">Accepted (' + active.length + ")</button>" +
      '  <button type="button" class="tab-btn ' + (tab === "history" ? "active" : "") + '" data-req-tab="history">Completed / History (' + history.length + ")</button>" +
      "</div>" +

      (list.length === 0
        ? '<div class="card" style="text-align:center;padding:42px;"><h3>No requests in this tab</h3><p class="text-muted">Discover mutual skill matches or send a new exchange invitation.</p><button type="button" class="btn btn-primary" data-nav="matches">Find Skill Matches</button></div>'
        : '<div class="flex flex-col gap-3">' +
          list.map(function (req) {
            var isIncoming = req.toUserId === user.id;
            var partnerId = isIncoming ? req.fromUserId : req.toUserId;
            var partner = window.SkillSwap.getUserById(partnerId);
            var actions = "";
            if (req.status === "Pending" && isIncoming) {
              actions =
                '<button type="button" class="btn btn-success btn-sm" data-req-action="accept" data-req-id="' + ui.esc(req.id) + '">' + ic.check(15) + " Accept</button>" +
                '<button type="button" class="btn btn-danger btn-sm" data-req-action="reject" data-req-id="' + ui.esc(req.id) + '">' + ic.x(15) + " Reject</button>";
            } else if (req.status === "Pending" && !isIncoming) {
              actions = '<button type="button" class="btn btn-danger btn-sm" data-req-action="cancel" data-req-id="' + ui.esc(req.id) + '">Cancel Request</button>';
            } else if (req.status === "Accepted") {
              actions =
                '<button type="button" class="btn btn-primary btn-sm" data-open-chat="' + ui.esc(partnerId) + '">' + ic.message(15) + " Message</button>" +
                '<button type="button" class="btn btn-success btn-sm" data-req-action="complete" data-req-id="' + ui.esc(req.id) + '">' + ic.check(15) + " Mark Completed</button>";
            }

            return (
              '<div class="card">' +
              '  <div class="flex justify-between items-start flex-wrap gap-3">' +
              '    <div class="flex items-center gap-3">' +
              ui.avatarHtml(partner) +
              '      <div>' +
              '        <div class="flex items-center gap-2 flex-wrap"><strong>' + ui.esc(partner ? partner.fullName : "Member") + "</strong>" + statusBadge(req.status) + "</div>" +
              '        <div class="text-xs text-muted mt-1">' +
              (isIncoming
                ? "Offers <strong>" + ui.esc(req.offeredSkill) + "</strong> ↔ Wants <strong>" + ui.esc(req.requestedSkill) + "</strong>"
                : "You offered <strong>" + ui.esc(req.offeredSkill) + "</strong> ↔ Requested <strong>" + ui.esc(req.requestedSkill) + "</strong>") +
              "        </div>" +
              "      </div>" +
              "    </div>" +
              '    <div class="flex flex-wrap gap-2">' + actions + '<button type="button" class="btn btn-outline btn-sm" data-view-profile="' + ui.esc(partnerId) + '">Profile</button></div>' +
              "  </div>" +
              '  <p class="text-sm text-muted mt-3" style="margin-bottom:0;background:#FAF9FE;padding:11px 14px;border-radius:12px;">"' + ui.esc(req.message) + '"</p>' +
              "</div>"
            );
          }).join("") +
          "</div>");

    return ui.renderAppShell("requests", inner, "Exchange Requests");
  }

  function renderMessagesPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var search = window.SkillSwap.uiState.chatSearch || "";
    var activeConvId = window.SkillSwap.uiState.activeConvId;

    var visibleConvs = state.conversations.filter(function (c) {
      if (state.blockedUserIds.indexOf(c.partnerId) !== -1) return false;
      var p = window.SkillSwap.getUserById(c.partnerId);
      if (!search.trim()) return true;
      var q = search.toLowerCase();
      return (p && p.fullName.toLowerCase().indexOf(q) !== -1) || (c.skillContext && c.skillContext.toLowerCase().indexOf(q) !== -1);
    });

    var activeConv = visibleConvs.find(function (c) { return c.id === activeConvId; }) || visibleConvs[0] || null;
    if (activeConv) {
      window.SkillSwap.uiState.activeConvId = activeConv.id;
    }

    var partner = activeConv ? window.SkillSwap.getUserById(activeConv.partnerId) : null;
    var mobileShowingThread = window.SkillSwap.uiState.mobileChatThreadOpen && activeConv;

    var emojis = ["👋", "🙌", "🎉", "💡", "📚", "🎨", "💻", "🎧", "✅", "🔥", "⭐", "🙏", "👍", "😊", "🚀", "📝"];

    var inner =
      '<div class="alert alert-blue mb-4">' +
      ic.shield(18) +
      '<div><strong>Offline Demo Messaging:</strong> Conversations, voice notes, and local file attachments (PDF, Docs, Recorded Videos) are simulated and saved in your browser\'s localStorage. Messages are not delivered to external users, and no phone or video calls are required.</div>' +
      "</div>" +

      '<div class="chat-layout">' +
      '  <div class="chat-sidebar ' + (mobileShowingThread ? "mobile-hidden" : "") + '">' +
      '    <div class="chat-sidebar-head">' +
      '      <div class="input-with-icon has-left-icon">' +
      '        <span class="input-left-icon">' + ic.search(16) + "</span>" +
      '        <input type="text" class="form-control" id="chat-search-input" placeholder="Search conversations..." value="' + ui.esc(search) + '">' +
      "      </div>" +
      "    </div>" +
      '    <div class="chat-list">' +
      (visibleConvs.length === 0
        ? '<p class="text-sm text-muted" style="padding:20px;text-align:center;">No conversations found. Start one from Find Skill Matches!</p>'
        : visibleConvs.map(function (c) {
            var p = window.SkillSwap.getUserById(c.partnerId);
            var last = c.messages[c.messages.length - 1];
            var activeCls = activeConv && c.id === activeConv.id ? " active" : "";
            return (
              '<button type="button" class="chat-thread-item' + activeCls + '" data-select-conv="' + ui.esc(c.id) + '">' +
              ui.avatarHtml(p, "avatar-sm") +
              '  <div style="min-width:0;flex:1;">' +
              '    <div class="flex justify-between items-center"><strong class="text-sm">' + ui.esc(p ? p.fullName : "Peer") + '</strong>' + (c.unread ? '<span class="badge badge-purple">' + c.unread + "</span>" : "") + "</div>" +
              '    <div class="text-xs text-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + ui.esc(c.skillContext || "") + "</div>" +
              '    <div class="text-xs text-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + ui.esc(last ? last.text : "Start chatting...") + "</div>" +
              "  </div>" +
              "</button>"
            );
          }).join("")) +
      "    </div>" +
      "  </div>" +

      '  <div class="chat-main ' + (!mobileShowingThread ? "mobile-hidden" : "") + '">' +
      (!activeConv
        ? '<div style="margin:auto;text-align:center;padding:40px;"><h3>Select a conversation</h3><p class="text-muted">Choose a peer on the left or message any match.</p></div>'
        : '<div class="chat-header">' +
          '  <div class="flex items-center gap-3">' +
          '    <button type="button" class="btn btn-outline btn-sm mobile-menu-btn" id="chat-back-list">← Chats</button>' +
          ui.avatarHtml(partner, "avatar-sm") +
          '    <div><div class="font-bold text-sm">' + ui.esc(partner ? partner.fullName : "Peer") + '</div><div class="text-xs text-muted">' + ui.esc(activeConv.skillContext) + "</div></div>" +
          "  </div>" +
          '  <div class="flex gap-2">' +
          '    <button type="button" class="btn btn-outline btn-sm" data-view-profile="' + ui.esc(activeConv.partnerId) + '">Profile</button>' +
          '    <button type="button" class="btn btn-secondary btn-sm" data-open-session-modal="' + ui.esc(activeConv.partnerId) + '">' + ic.calendar(14) + " Book Session</button>" +
          "  </div>" +
          "</div>" +
          '<div class="chat-messages" id="chat-messages-scroll">' +
          activeConv.messages.map(function (m) {
            var isMine = m.senderId === user.id;
            var attachHtml = "";
            if (m.attachment) {
              var iconHtml = m.attachment.kind === "voice" ? ic.mic(16) : (m.attachment.kind === "video" ? ic.video(16) : ic.file(16));
              var subText = m.attachment.kind === "voice"
                ? "Simulated Voice Message • " + ui.esc(m.attachment.duration || "0:12")
                : ui.esc((m.attachment.kind || "FILE").toUpperCase()) + " • " + ui.esc(m.attachment.size || "Local");
              attachHtml =
                '<div class="chat-attachment">' +
                iconHtml +
                '  <div><div class="font-bold">' + ui.esc(m.attachment.name) + '</div><div class="text-xs" style="opacity:0.85;">' + subText + "</div></div>" +
                "</div>";
            }
            return (
              '<div class="msg-row ' + (isMine ? "mine" : "theirs") + '">' +
              '  <div class="msg-bubble">' +
              '    <div>' + ui.esc(m.text) + "</div>" +
              attachHtml +
              "  </div>" +
              '  <div class="msg-meta"><span>' + ui.esc(m.timestamp) + "</span>" + (isMine ? "<span>• " + ui.esc(m.status || "Sent") + "</span>" : "") + "</div>" +
              "</div>"
            );
          }).join("") +
          "</div>" +
          '<div class="chat-composer">' +
          (window.SkillSwap.uiState.emojiOpen
            ? '<div class="emoji-popover">' + emojis.map(function (em) {
                return '<button type="button" class="emoji-btn" data-insert-emoji="' + em + '">' + em + "</button>";
              }).join("") + "</div>"
            : "") +
          (window.SkillSwap.uiState.voiceDraftOpen
            ? '<div class="alert alert-info mb-2 justify-between items-center">' +
              '  <div class="flex items-center gap-2">' + ic.mic(16) + ' <span><strong>Simulated Voice Note Ready</strong> (0:14 waveform preview)</span></div>' +
              '  <div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm" id="send-voice-note-btn">Send Voice Note</button><button type="button" class="btn btn-ghost btn-sm" id="cancel-voice-note-btn">Cancel</button></div>' +
              "</div>"
            : "") +
          '  <form id="chat-send-form" class="flex items-center gap-2 flex-wrap">' +
          '    <button type="button" class="icon-btn" id="toggle-emoji-btn" title="Emoji">' + ic.smile(17) + "</button>" +
          '    <button type="button" class="icon-btn" id="toggle-voice-btn" title="Send Voice Message">' + ic.mic(17) + "</button>" +
          '    <label class="icon-btn" title="Attach PDF, Document, or Recorded Video" style="cursor:pointer;">' +
          ic.paperclip(17) +
          '      <input type="file" id="chat-file-input" accept=".pdf,.doc,.docx,.txt,.md,.mp4,.webm,.mov" style="display:none;">' +
          "    </label>" +
          '    <input type="text" class="form-control" id="chat-text-input" placeholder="Write a message (offline demo)..." style="flex:1;min-width:180px;">' +
          '    <button type="submit" class="btn btn-primary">' + ic.send(16) + " Send</button>" +
          "  </form>" +
          "</div>") +
      "  </div>" +
      "</div>";

    return ui.renderAppShell("messages", inner, "Messages");
  }

  function renderSessionsPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var tab = window.SkillSwap.uiState.sessionsTab || "Upcoming";

    var filtered = state.sessions.filter(function (s) { return s.status === tab; });

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Learning Sessions</h1><p class="page-subtitle">Schedule structured async or shared skill sessions, track completion, and exchange feedback.</p></div>' +
      '  <button type="button" class="btn btn-primary" data-open-session-modal="">' + ic.plus(16) + " Create Session</button>" +
      "</div>" +

      '<div class="tabs mb-4">' +
      ["Upcoming", "Completed", "Cancelled"].map(function (t) {
        var count = state.sessions.filter(function (s) { return s.status === t; }).length;
        return '<button type="button" class="tab-btn ' + (tab === t ? "active" : "") + '" data-ses-tab="' + t + '">' + t + " (" + count + ")</button>";
      }).join("") +
      "</div>" +

      (filtered.length === 0
        ? '<div class="card" style="text-align:center;padding:42px;"><h3>No ' + ui.esc(tab.toLowerCase()) + ' sessions</h3><p class="text-muted">Create a learning session with any skill partner to stay consistent.</p><button type="button" class="btn btn-primary" data-open-session-modal="">Schedule Session</button></div>'
        : '<div class="grid-2">' +
          filtered.map(function (s) {
            var partner = window.SkillSwap.getUserById(s.partnerId);
            return (
              '<div class="card">' +
              '  <div class="flex justify-between items-start gap-2 mb-2">' +
              '    <div>' +
              '      <h3 style="margin:0;font-size:1.08rem;">' + ui.esc(s.skill) + "</h3>" +
              '      <div class="text-xs text-muted mt-1">Partner: <strong>' + ui.esc(partner ? partner.fullName : "Peer") + "</strong> • Role: " + ui.esc(s.role) + "</div>" +
              "    </div>" +
              statusBadge(s.status) +
              "  </div>" +
              '  <div class="flex flex-wrap gap-2 mt-3">' +
              '    <span class="badge badge-purple">' + ic.calendar(13) + " " + ui.esc(s.date) + "</span>" +
              '    <span class="badge badge-blue">' + ic.clock(13) + " " + ui.esc(s.time) + " (" + ui.esc(s.duration) + ")</span>" +
              '    <span class="badge badge-neutral">' + ui.methodIcon(s.method) + " " + ui.esc(s.method) + "</span>" +
              "  </div>" +
              '  <p class="text-sm text-muted mt-3">' + ui.esc(s.notes || "No session notes added.") + "</p>" +
              (s.rating
                ? '<div class="alert alert-success mt-2" style="padding:10px 12px;">' + ic.star(15) + ' <div><strong>Rated ' + s.rating + '/5:</strong> "' + ui.esc(s.feedback) + '"</div></div>'
                : "") +
              (s.status === "Upcoming"
                ? '<div class="flex gap-2 mt-4">' +
                  '  <button type="button" class="btn btn-success btn-sm" data-complete-session="' + ui.esc(s.id) + '">' + ic.check(15) + " Complete & Rate</button>" +
                  '  <button type="button" class="btn btn-danger btn-sm" data-cancel-session="' + ui.esc(s.id) + '">Cancel Session</button>' +
                  "</div>"
                : "") +
              "</div>"
            );
          }).join("") +
          "</div>");

    return ui.renderAppShell("sessions", inner, "Learning Sessions");
  }

  function renderAchievementsPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var sd = window.SkillSwap.sampleData;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();

    var level = Math.floor(user.learningPoints / 250) + 1;
    var nextLevelPts = level * 250;
    var levelPct = Math.min(100, Math.round(((user.learningPoints % 250) / 250) * 100));
    var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Achievements & Gamification</h1><p class="page-subtitle">Earn Learning Points, build your weekly streak, and unlock SkillSwap badges.</p></div>' +
      '  <span class="badge badge-purple" style="font-size:0.9rem;padding:8px 16px;">Level ' + level + " • " + user.learningPoints + " pts</span>" +
      "</div>" +

      '<div class="grid-2 mb-4">' +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Progress to Level ' + (level + 1) + '</h3><span class="text-xs font-bold" style="color:var(--primary);">' + user.learningPoints + " / " + nextLevelPts + " pts</span></div>" +
      '    <div class="progress-track mb-3"><div class="progress-fill" style="width:' + levelPct + '%;"></div></div>' +
      '    <p class="text-sm text-muted" style="margin:0;">Complete learning sessions (+75 pts), finish exchanges (+100 pts), or share resources in chat to level up.</p>' +
      "  </div>" +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Weekly Learning Streak</h3><span class="badge badge-warning">' + ic.flame(14) + " " + user.streakDays + " Days</span></div>" +
      '    <div class="streak-days">' +
      days.map(function (d, i) {
        var done = i < user.streakDays;
        return '<div class="streak-day ' + (done ? "done" : "") + '">' + d + '<div class="mt-1">' + (done ? "✓" : "•") + "</div></div>";
      }).join("") +
      "    </div>" +
      "  </div>" +
      "</div>" +

      '<h2 style="font-size:1.2rem;margin:0 0 14px;">Skill Badges (' + state.unlockedBadges.length + " / " + sd.BADGE_CATALOG.length + " Unlocked)</h2>" +
      '<div class="grid-3 mb-6">' +
      sd.BADGE_CATALOG.map(function (b) {
        var found = state.unlockedBadges.find(function (u) { return u.badgeId === b.id; });
        return (
          '<div class="card" style="opacity:' + (found ? "1" : "0.72") + ';border-color:' + (found ? "#CFC2FF" : "var(--border)") + ';">' +
          '  <div class="flex justify-between items-center mb-2">' +
          '    <div class="stat-icon" style="width:42px;height:42px;background:' + (found ? "var(--light-purple)" : "#F1F2F8") + ";color:" + (found ? b.color : "var(--text-soft)") + ';">' + ic.award(20) + "</div>" +
          (found ? '<span class="badge badge-success">Unlocked</span>' : '<span class="badge badge-neutral">Locked</span>') +
          "  </div>" +
          '  <h3 class="card-title">' + ui.esc(b.title) + "</h3>" +
          '  <p class="text-xs text-muted mt-1">' + ui.esc(b.description) + "</p>" +
          '  <div class="text-xs font-bold" style="color:var(--primary);">+' + b.points + " Learning Points" + (found ? " • Earned " + ui.esc(found.earnedAt) : "") + "</div>" +
          "</div>"
        );
      }).join("") +
      "</div>" +

      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Achievement History</h3></div>' +
      state.unlockedBadges.map(function (u) {
        var meta = sd.BADGE_CATALOG.find(function (b) { return b.id === u.badgeId; });
        return (
          '<div class="flex justify-between items-center" style="padding:10px 0;border-bottom:1px solid var(--border);">' +
          '  <div><strong>' + ui.esc(meta ? meta.title : u.badgeId) + '</strong><div class="text-xs text-muted">' + ui.esc(u.note) + "</div></div>" +
          '  <span class="badge badge-purple">' + ui.esc(u.earnedAt) + "</span>" +
          "</div>"
        );
      }).join("") +
      "</div>";

    return ui.renderAppShell("achievements", inner, "Achievements");
  }

  function renderSettingsPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var p = user.privacy || { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true };
    var n = user.notifications || { requests: true, sessions: true, messages: true, achievements: true };

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Settings & Privacy</h1><p class="page-subtitle">Control who sees your profile, manage blocked peers, and configure local demo storage.</p></div>' +
      "</div>" +

      '<div class="grid-2">' +
      '  <div class="card">' +
      '    <h3 class="card-title mb-4">Privacy & Notifications</h3>' +
      '    <form id="settings-form">' +
      '      <div class="form-group">' +
      '        <label class="form-label" for="set-visibility">Profile Visibility</label>' +
      '        <select class="form-control" id="set-visibility">' +
      '          <option value="public" ' + (p.profileVisibility === "public" ? "selected" : "") + ">Public to SkillSwap Community</option>" +
      '          <option value="matches" ' + (p.profileVisibility === "matches" ? "selected" : "") + ">Visible to Skill Matches Only</option>" +
      '          <option value="private" ' + (p.profileVisibility === "private" ? "selected" : "") + ">Private (Hidden from Explore & Search)</option>" +
      "        </select>" +
      "      </div>" +
      '      <label class="flex items-center gap-2 mb-3 text-sm" style="cursor:pointer;"><input type="checkbox" id="set-show-loc" ' + (p.showLocation ? "checked" : "") + "> Show my city/location on match cards</label>" +
      '      <label class="flex items-center gap-2 mb-3 text-sm" style="cursor:pointer;"><input type="checkbox" id="set-allow-msg" ' + (p.allowNonMatchMessages ? "checked" : "") + "> Allow messages from non-mutual matches</label>" +
      '      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;">' +
      '      <label class="flex items-center gap-2 mb-2 text-sm" style="cursor:pointer;"><input type="checkbox" id="set-notif-req" ' + (n.requests ? "checked" : "") + "> Notify on new Exchange Requests</label>" +
      '      <label class="flex items-center gap-2 mb-2 text-sm" style="cursor:pointer;"><input type="checkbox" id="set-notif-ses" ' + (n.sessions ? "checked" : "") + "> Notify on Learning Session updates</label>" +
      '      <label class="flex items-center gap-2 mb-4 text-sm" style="cursor:pointer;"><input type="checkbox" id="set-notif-ach" ' + (n.achievements ? "checked" : "") + "> Notify on unlocked Badges</label>" +
      '      <button type="submit" class="btn btn-primary">Save Settings</button>' +
      "    </form>" +
      "  </div>" +

      '  <div class="flex flex-col gap-4">' +
      '    <div class="card">' +
      '      <h3 class="card-title mb-2">Blocked Users (' + state.blockedUserIds.length + ")</h3>" +
      (state.blockedUserIds.length === 0
        ? '<p class="text-sm text-muted">You have not blocked any users.</p>'
        : state.blockedUserIds.map(function (bid) {
            var bu = window.SkillSwap.getUserById(bid);
            return (
              '<div class="flex justify-between items-center" style="padding:10px 0;border-bottom:1px solid var(--border);">' +
              '  <span><strong>' + ui.esc(bu ? bu.fullName : bid) + "</strong></span>" +
              '  <button type="button" class="btn btn-outline btn-sm" data-unblock-user="' + ui.esc(bid) + '">Unblock</button>' +
              "</div>"
            );
          }).join("")) +
      "    </div>" +

      '    <div class="card">' +
      '      <h3 class="card-title mb-2">Offline Demo Data Management</h3>' +
      '      <p class="text-sm text-muted">All demo edits are saved in browser <code>localStorage</code>. You can export your JSON snapshot or restore the original sample dataset.</p>' +
      '      <div class="flex flex-wrap gap-2 mt-3">' +
      '        <button type="button" class="btn btn-secondary btn-sm" id="export-demo-json">Export Demo JSON</button>' +
      '        <button type="button" class="btn btn-danger btn-sm" id="reset-demo-data">Reset Demo Data</button>' +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>";

    return ui.renderAppShell("settings", inner, "Settings");
  }

  function renderHelpSafetyPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var sd = window.SkillSwap.sampleData;
    var state = window.SkillSwap.appState;
    var currentUser = window.SkillSwap.getCurrentUser();
    var otherUsers = state.users.filter(function (u) { return !currentUser || u.id !== currentUser.id; });
    var openFaq = window.SkillSwap.uiState.openFaqIndex;

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Help & Safety Center</h1><p class="page-subtitle">Community guidelines, safe file rules, FAQs, and user reporting & blocking tools.</p></div>' +
      "</div>" +

      '<div class="grid-3 mb-4">' +
      '  <div class="card"><div class="stat-icon mb-2" style="background:var(--light-purple);color:var(--primary);">' + ic.shield(22) + '</div><h3 class="card-title">Never Pay Money</h3><p class="text-sm text-muted mt-1">SkillSwap is strictly peer-to-peer knowledge trade. Report anyone requesting payment.</p></div>' +
      '  <div class="card"><div class="stat-icon mb-2" style="background:var(--light-blue);color:var(--blue);">' + ic.file(22) + '</div><h3 class="card-title">Safe File Validation</h3><p class="text-sm text-muted mt-1">Chat attachments only accept PDF, DOC/DOCX, TXT, MD, MP4, WEBM, and MOV under 10 MB.</p></div>' +
      '  <div class="card"><div class="stat-icon mb-2" style="background:var(--danger-bg);color:var(--danger);">' + ic.ban(22) + '</div><h3 class="card-title">Block & Report Anytime</h3><p class="text-sm text-muted mt-1">Blocking hides a user from your matches, explore catalog, and messaging immediately.</p></div>' +
      "</div>" +

      '<div class="grid-2">' +
      '  <div class="card">' +
      '    <h3 class="card-title mb-3">Frequently Asked Questions</h3>' +
      '    <div class="flex flex-col gap-2">' +
      sd.FAQS.map(function (f, idx) {
        var isOpen = openFaq === idx;
        return (
          '<div class="faq-item">' +
          '  <button type="button" class="faq-trigger" data-faq-toggle="' + idx + '">' +
          '    <span>' + ui.esc(f.q) + "</span>" +
          ic.chevronDown(16) +
          "  </button>" +
          (isOpen ? '<div class="faq-body">' + ui.esc(f.a) + "</div>" : "") +
          "</div>"
        );
      }).join("") +
      "    </div>" +
      "  </div>" +

      '  <div class="flex flex-col gap-4">' +
      '    <div class="card">' +
      '      <h3 class="card-title mb-2">' + ic.flag(17) + " Report a User</h3>" +
      '      <p class="text-xs text-muted">Reports are logged locally in this offline preview to demonstrate safety workflows.</p>' +
      '      <form id="safety-report-form">' +
      '        <div class="form-group">' +
      '          <label class="form-label">Select Member</label>' +
      '          <select class="form-control" id="rep-user" required>' +
      otherUsers.map(function (u) {
        return '<option value="' + ui.esc(u.id) + '">' + ui.esc(u.fullName) + " (" + ui.esc(u.location) + ")</option>";
      }).join("") +
      "          </select>" +
      "        </div>" +
      '        <div class="form-group">' +
      '          <label class="form-label">Reason</label>' +
      '          <select class="form-control" id="rep-reason">' +
      '            <option>Requested money or paid tutoring</option>' +
      '            <option>Spam or suspicious attachment</option>' +
      '            <option>Harassment or disrespectful behavior</option>' +
      '            <option>Misleading skill profile</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="form-group">' +
      '          <label class="form-label">Details</label>' +
      '          <textarea class="form-control" id="rep-details" style="min-height:70px;" placeholder="Describe what happened..." required></textarea>' +
      "        </div>" +
      '        <div class="flex flex-wrap gap-2">' +
      '          <button type="submit" class="btn btn-primary btn-sm">Submit Safety Report</button>' +
      '          <button type="button" class="btn btn-danger btn-sm" id="quick-block-selected">' + ic.ban(14) + " Block Selected User</button>" +
      "        </div>" +
      "      </form>" +
      "    </div>" +

      '    <div class="card">' +
      '      <h3 class="card-title mb-2">Submitted Safety Reports (' + state.reports.length + ")</h3>" +
      (state.reports.length === 0
        ? '<p class="text-xs text-muted">No reports submitted yet.</p>'
        : state.reports.map(function (r) {
            var target = window.SkillSwap.getUserById(r.targetUserId);
            return '<div class="text-xs" style="padding:8px 0;border-bottom:1px solid var(--border);"><strong>' + ui.esc(target ? target.fullName : r.targetUserId) + "</strong> — " + ui.esc(r.reason) + '<div class="text-muted">' + ui.esc(r.details) + " (" + ui.esc(r.createdAt) + ")</div></div>";
          }).join("")) +
      "    </div>" +
      "  </div>" +
      "</div>";

    if (currentUser) {
      return ui.renderAppShell("help-safety", inner, "Help & Safety");
    }
    return ui.renderPublicNavbar("help-safety") + '<main class="container" style="padding-top:34px;padding-bottom:60px;">' + inner + "</main>" + ui.renderFooter();
  }

  window.SkillSwap.pagesSocial = {
    renderRequestsPage: renderRequestsPage,
    renderMessagesPage: renderMessagesPage,
    renderSessionsPage: renderSessionsPage,
    renderAchievementsPage: renderAchievementsPage,
    renderSettingsPage: renderSettingsPage,
    renderHelpSafetyPage: renderHelpSafetyPage
  };
})();
