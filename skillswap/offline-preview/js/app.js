(function () {
  window.SkillSwap = window.SkillSwap || {};
  var storage = window.SkillSwap.storage;
  var ui = window.SkillSwap.ui;
  var sd = window.SkillSwap.sampleData;

  window.SkillSwap.appState = storage.loadState();

  window.SkillSwap.uiState = {
    currentPage: window.SkillSwap.appState.currentUserId ? "dashboard" : "landing",
    mobileSidebarOpen: false,
    notifOpen: false,
    viewedProfileId: null,
    onlyMutualMatches: false,
    requestsTab: "incoming",
    sessionsTab: "Upcoming",
    activeConvId: "conv_carlos",
    chatSearch: "",
    emojiOpen: false,
    voiceDraftOpen: false,
    mobileChatThreadOpen: false,
    openFaqIndex: 0,
    exploreFilters: {
      query: "",
      category: "All",
      level: "All",
      method: "All"
    }
  };

  window.SkillSwap.getCurrentUser = function () {
    var id = window.SkillSwap.appState.currentUserId;
    if (!id) return null;
    return window.SkillSwap.appState.users.find(function (u) { return u.id === id; }) || null;
  };

  window.SkillSwap.getUserById = function (id) {
    return window.SkillSwap.appState.users.find(function (u) { return u.id === id; }) || null;
  };

  function persist() {
    storage.saveState(window.SkillSwap.appState);
  }

  function addActivity(text) {
    window.SkillSwap.appState.activities.unshift({
      id: storage.uid("act"),
      text: text,
      time: "Just now"
    });
    if (window.SkillSwap.appState.activities.length > 20) {
      window.SkillSwap.appState.activities.pop();
    }
  }

  function unlockBadge(badgeId, note) {
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    if (!user) return;
    var exists = state.unlockedBadges.some(function (b) { return b.badgeId === badgeId; });
    if (exists) return;
    var meta = sd.BADGE_CATALOG.find(function (b) { return b.id === badgeId; });
    if (!meta) return;
    var today = new Date().toISOString().slice(0, 10);
    state.unlockedBadges.unshift({ badgeId: badgeId, earnedAt: today, note: note });
    user.learningPoints += meta.points;
    state.notifications.unshift({
      id: storage.uid("notif"),
      title: "Badge Unlocked: " + meta.title,
      body: "+" + meta.points + " Learning Points • " + note,
      time: "Just now",
      read: false,
      targetPage: "achievements"
    });
    addActivity("Unlocked badge '" + meta.title + "' (+" + meta.points + " pts)");
    ui.showToast("Badge unlocked: " + meta.title + " (+" + meta.points + " pts)!", "success");
  }

  function evaluateAchievements() {
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    if (!user) return;
    if (storage.calculateProfileCompletion(user) >= 100) {
      unlockBadge("profile_pioneer", "Reached 100% profile completion");
    }
    var completed = state.requests.some(function (r) { return r.status === "Completed"; }) ||
      state.sessions.some(function (s) { return s.status === "Completed"; });
    if (completed) {
      unlockBadge("first_exchange", "Completed your first skill exchange");
    }
    if ((user.teachSkills || []).length >= 2 && state.sessions.some(function (s) { return s.status === "Completed" && s.role === "Teaching"; })) {
      unlockBadge("knowledge_sharer", "Shared 2+ skills and taught a session");
    }
    if (state.sessions.filter(function (s) { return s.status === "Completed"; }).length >= 2 || user.streakDays >= 5) {
      unlockBadge("consistent_learner", "Kept up a strong learning streak");
    }
  }

  function navigate(page) {
    var protectedPages = ["dashboard", "matches", "my-skills", "requests", "messages", "sessions", "achievements", "settings"];
    var user = window.SkillSwap.getCurrentUser();
    if (protectedPages.indexOf(page) !== -1 && !user) {
      ui.showToast("Please log in or launch the Demo Account first.", "info");
      window.SkillSwap.uiState.currentPage = "login";
    } else {
      window.SkillSwap.uiState.currentPage = page;
    }
    window.SkillSwap.uiState.mobileSidebarOpen = false;
    window.SkillSwap.uiState.notifOpen = false;
    window.SkillSwap.uiState.emojiOpen = false;
    render();
    window.scrollTo(0, 0);
  }

  function loginAsDemo() {
    var state = window.SkillSwap.appState;
    var alex = state.users.find(function (u) { return u.email === "alex@skillswap.demo"; }) || state.users[0];
    state.currentUserId = alex.id;
    persist();
    ui.showToast("Logged into Demo Account as " + alex.fullName, "success");
    navigate("dashboard");
  }

  function openSkillModal(kind, editId) {
    var user = window.SkillSwap.getCurrentUser();
    if (!user) return;
    var list = kind === "teach" ? user.teachSkills : user.learnSkills;
    var existing = editId ? list.find(function (s) { return s.id === editId; }) : null;
    var selectedMethods = existing ? existing.methods : ["Documents", "Text"];

    var body =
      '<form id="skill-modal-form" data-kind="' + kind + '" data-edit-id="' + ui.esc(editId || "") + '">' +
      '  <div class="form-group">' +
      '    <label class="form-label">Skill Name *</label>' +
      '    <input class="form-control" id="sk-name" value="' + ui.esc(existing ? existing.name : "") + '" placeholder="e.g. UI/UX Design, Python, Spanish" required>' +
      "  </div>" +
      '  <div class="grid-2" style="gap:12px;">' +
      '    <div class="form-group">' +
      '      <label class="form-label">Category</label>' +
      '      <select class="form-control" id="sk-cat">' +
      sd.SKILL_CATEGORIES.map(function (c) {
        return '<option value="' + c + '" ' + (existing && existing.category === c ? "selected" : "") + ">" + c + "</option>";
      }).join("") +
      "      </select>" +
      "    </div>" +
      '    <div class="form-group">' +
      '      <label class="form-label">Skill Level</label>' +
      '      <select class="form-control" id="sk-level">' +
      sd.SKILL_LEVELS.map(function (l) {
        return '<option value="' + l + '" ' + (existing && existing.level === l ? "selected" : "") + ">" + l + "</option>";
      }).join("") +
      "      </select>" +
      "    </div>" +
      "  </div>" +
      '  <div class="form-group">' +
      '    <label class="form-label">Description *</label>' +
      '    <textarea class="form-control" id="sk-desc" placeholder="Describe what topics or format you prefer..." required>' + ui.esc(existing ? existing.description : "") + "</textarea>" +
      "  </div>" +
      '  <div class="form-group">' +
      '    <label class="form-label">Preferred Learning Methods</label>' +
      '    <div class="flex flex-wrap gap-3 mt-1">' +
      sd.LEARNING_METHODS.map(function (m) {
        var checked = selectedMethods.indexOf(m) !== -1 ? "checked" : "";
        return '<label class="flex items-center gap-1 text-sm" style="cursor:pointer;"><input type="checkbox" name="sk-methods" value="' + m + '" ' + checked + "> " + m + "</label>";
      }).join("") +
      "    </div>" +
      "  </div>" +
      '  <div class="flex gap-2 mt-4" style="justify-content:flex-end;">' +
      '    <button type="button" class="btn btn-outline" data-close-modal>Cancel</button>' +
      '    <button type="submit" class="btn btn-primary">' + (existing ? "Save Changes" : "Add Skill") + "</button>" +
      "  </div>" +
      "</form>";

    ui.openModal((existing ? "Edit " : "Add ") + (kind === "teach" ? "Skill I Teach" : "Skill to Learn"), body);
  }

  function openRequestModal(targetUserId, defaultReqSkill) {
    var user = window.SkillSwap.getCurrentUser();
    if (!user) {
      ui.showToast("Please log in to send an exchange request.", "info");
      navigate("login");
      return;
    }
    var state = window.SkillSwap.appState;
    var peers = state.users.filter(function (u) {
      return u.id !== user.id && state.blockedUserIds.indexOf(u.id) === -1;
    });
    var chosen = (targetUserId && window.SkillSwap.getUserById(targetUserId)) || peers[0];
    if (!chosen) return;

    var myTeach = (user.teachSkills && user.teachSkills.length) ? user.teachSkills : [{ name: "General Mentoring" }];
    var theirTeach = (chosen.teachSkills && chosen.teachSkills.length) ? chosen.teachSkills : [{ name: "Skill Exchange" }];

    var body =
      '<form id="send-request-form">' +
      '  <div class="form-group">' +
      '    <label class="form-label">Exchange Partner</label>' +
      '    <select class="form-control" id="req-partner">' +
      peers.map(function (p) {
        return '<option value="' + ui.esc(p.id) + '" ' + (p.id === chosen.id ? "selected" : "") + ">" + ui.esc(p.fullName) + " (" + ui.esc(p.location) + ")</option>";
      }).join("") +
      "    </select>" +
      "  </div>" +
      '  <div class="grid-2" style="gap:12px;">' +
      '    <div class="form-group">' +
      '      <label class="form-label">Skill You Offer</label>' +
      '      <select class="form-control" id="req-offered">' +
      myTeach.map(function (s) {
        return '<option value="' + ui.esc(s.name) + '">' + ui.esc(s.name) + "</option>";
      }).join("") +
      "      </select>" +
      "    </div>" +
      '    <div class="form-group">' +
      '      <label class="form-label">Skill You Want to Learn</label>' +
      '      <input class="form-control" id="req-wanted" value="' + ui.esc(defaultReqSkill || theirTeach[0].name) + '" required>' +
      "    </div>" +
      "  </div>" +
      '  <div class="form-group">' +
      '    <label class="form-label">Introductory Message *</label>' +
      '    <textarea class="form-control" id="req-msg" required>Hi ' + ui.esc(chosen.fullName.split(" ")[0]) + "! Would love to swap skills via async notes and guides.</textarea>" +
      "  </div>" +
      '  <div class="flex gap-2 mt-4" style="justify-content:flex-end;">' +
      '    <button type="button" class="btn btn-outline" data-close-modal>Cancel</button>' +
      '    <button type="submit" class="btn btn-primary">Send Exchange Request</button>' +
      "  </div>" +
      "</form>";

    ui.openModal("Send Skill Exchange Request", body);
  }

  function openSessionModal(partnerId) {
    var user = window.SkillSwap.getCurrentUser();
    var state = window.SkillSwap.appState;
    var peers = state.users.filter(function (u) {
      return u.id !== user.id && state.blockedUserIds.indexOf(u.id) === -1;
    });
    var defaultPeer = (partnerId && window.SkillSwap.getUserById(partnerId)) || peers[0];
    var skillOptions = (user.teachSkills || []).concat(user.learnSkills || []);

    var body =
      '<form id="create-session-form">' +
      '  <div class="grid-2" style="gap:12px;">' +
      '    <div class="form-group">' +
      '      <label class="form-label">Exchange Partner *</label>' +
      '      <select class="form-control" id="ses-partner">' +
      peers.map(function (p) {
        return '<option value="' + ui.esc(p.id) + '" ' + (defaultPeer && p.id === defaultPeer.id ? "selected" : "") + ">" + ui.esc(p.fullName) + "</option>";
      }).join("") +
      "      </select>" +
      "    </div>" +
      '    <div class="form-group">' +
      '      <label class="form-label">Your Role</label>' +
      '      <select class="form-control" id="ses-role"><option value="Learning">Learning</option><option value="Teaching">Teaching</option></select>' +
      "    </div>" +
      "  </div>" +
      '  <div class="grid-2" style="gap:12px;">' +
      '    <div class="form-group">' +
      '      <label class="form-label">Skill *</label>' +
      '      <input class="form-control" id="ses-skill" list="ses-skill-list" value="' + ui.esc((skillOptions[0] && skillOptions[0].name) || "UI/UX Design") + '" required>' +
      '      <datalist id="ses-skill-list">' + skillOptions.map(function (s) { return '<option value="' + ui.esc(s.name) + '">'; }).join("") + "</datalist>" +
      "    </div>" +
      '    <div class="form-group">' +
      '      <label class="form-label">Learning Method</label>' +
      '      <select class="form-control" id="ses-method">' +
      sd.LEARNING_METHODS.map(function (m) { return '<option value="' + m + '">' + m + "</option>"; }).join("") +
      "      </select>" +
      "    </div>" +
      "  </div>" +
      '  <div class="grid-3" style="gap:12px;">' +
      '    <div class="form-group"><label class="form-label">Date *</label><input type="date" class="form-control" id="ses-date" value="2026-12-20" required></div>' +
      '    <div class="form-group"><label class="form-label">Time *</label><input type="time" class="form-control" id="ses-time" value="18:00" required></div>' +
      '    <div class="form-group"><label class="form-label">Duration</label><select class="form-control" id="ses-dur"><option>30 mins</option><option selected>45 mins</option><option>60 mins</option></select></div>' +
      "  </div>" +
      '  <div class="form-group"><label class="form-label">Session Plan / Notes</label><textarea class="form-control" id="ses-notes" placeholder="Topics, shared PDFs, or goals for this session..."></textarea></div>' +
      '  <div class="flex gap-2 mt-4" style="justify-content:flex-end;">' +
      '    <button type="button" class="btn btn-outline" data-close-modal>Cancel</button>' +
      '    <button type="submit" class="btn btn-primary">Schedule Session</button>' +
      "  </div>" +
      "</form>";

    ui.openModal("Create Learning Session", body);
  }

  function openCompleteSessionModal(sessionId) {
    var body =
      '<form id="complete-session-form" data-session-id="' + ui.esc(sessionId) + '">' +
      '  <div class="form-group">' +
      '    <label class="form-label">Session Rating</label>' +
      '    <select class="form-control" id="rate-stars">' +
      '      <option value="5">★★★★★ (5/5) — Exceptional Exchange</option>' +
      '      <option value="4">★★★★☆ (4/5) — Very Helpful</option>' +
      '      <option value="3">★★★☆☆ (3/5) — Good</option>' +
      '      <option value="2">★★☆☆☆ (2/5) — Fair</option>' +
      '      <option value="1">★☆☆☆☆ (1/5) — Needs Improvement</option>' +
      "    </select>" +
      "  </div>" +
      '  <div class="form-group">' +
      '    <label class="form-label">Feedback for Your Partner *</label>' +
      '    <textarea class="form-control" id="rate-feedback" placeholder="Share what you learned or appreciated..." required></textarea>' +
      "  </div>" +
      '  <div class="flex gap-2 mt-4" style="justify-content:flex-end;">' +
      '    <button type="button" class="btn btn-outline" data-close-modal>Cancel</button>' +
      '    <button type="submit" class="btn btn-success">Complete & Earn +75 pts</button>' +
      "  </div>" +
      "</form>";
    ui.openModal("Complete Learning Session", body);
  }

  function openOrCreateChat(partnerId) {
    var user = window.SkillSwap.getCurrentUser();
    if (!user) {
      ui.showToast("Please log in to message community members.", "info");
      navigate("login");
      return;
    }
    var state = window.SkillSwap.appState;
    if (state.blockedUserIds.indexOf(partnerId) !== -1) {
      ui.showToast("Unblock this user in Settings before messaging.", "error");
      return;
    }
    var conv = state.conversations.find(function (c) { return c.partnerId === partnerId; });
    if (!conv) {
      var partner = window.SkillSwap.getUserById(partnerId);
      var skillLabel = partner && partner.teachSkills[0] ? partner.teachSkills[0].name : "Skill Exchange";
      conv = {
        id: storage.uid("conv"),
        partnerId: partnerId,
        skillContext: skillLabel,
        unread: 0,
        messages: [
          {
            id: storage.uid("msg"),
            senderId: partnerId,
            type: "text",
            text: "Hi " + user.fullName.split(" ")[0] + "! Feel free to share your learning goals, a PDF, or a quick voice note here.",
            timestamp: storage.formatNowTime(),
            status: "Read"
          }
        ]
      };
      state.conversations.unshift(conv);
      persist();
    }
    conv.unread = 0;
    window.SkillSwap.uiState.activeConvId = conv.id;
    window.SkillSwap.uiState.mobileChatThreadOpen = true;
    navigate("messages");
  }

  function appendChatMessage(type, text, attachment) {
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var conv = state.conversations.find(function (c) { return c.id === window.SkillSwap.uiState.activeConvId; });
    if (!conv || !user) return;
    conv.messages.push({
      id: storage.uid("msg"),
      senderId: user.id,
      type: type || "text",
      text: text,
      attachment: attachment || null,
      timestamp: storage.formatNowTime(),
      status: "Sent"
    });
    unlockBadge("helpful_communicator", "Sent a message or attachment in SkillSwap Chat");
    persist();
    render();
    var scrollEl = document.getElementById("chat-messages-scroll");
    if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

    // Simulated local demo reply for interactive offline testing
    var partner = window.SkillSwap.getUserById(conv.partnerId);
    setTimeout(function () {
      var msg = conv.messages[conv.messages.length - 1];
      if (msg && msg.senderId === user.id) msg.status = "Read";
      conv.messages.push({
        id: storage.uid("msg"),
        senderId: conv.partnerId,
        type: "text",
        text: "[Offline Demo Auto-Reply from " + (partner ? partner.fullName.split(" ")[0] : "Peer") + "] Got it! Thanks for sharing—let's keep our skill swap moving forward.",
        timestamp: storage.formatNowTime(),
        status: "Read"
      });
      persist();
      if (window.SkillSwap.uiState.currentPage === "messages") {
        render();
        var s2 = document.getElementById("chat-messages-scroll");
        if (s2) s2.scrollTop = s2.scrollHeight;
      }
    }, 650);
  }

  function render() {
    var page = window.SkillSwap.uiState.currentPage;
    var root = document.getElementById("app");
    if (!root) return;

    var pp = window.SkillSwap.pagesPublic;
    var pa = window.SkillSwap.pagesApp;
    var ps = window.SkillSwap.pagesSocial;

    var html = "";
    switch (page) {
      case "landing": html = pp.renderLandingPage(); break;
      case "login": html = pp.renderLoginPage(); break;
      case "register": html = pp.renderRegisterPage(); break;
      case "dashboard": html = pa.renderDashboardPage(); break;
      case "explore": html = pa.renderExplorePage(); break;
      case "matches": html = pa.renderMatchesPage(); break;
      case "profile": html = pa.renderProfilePage(); break;
      case "my-skills": html = pa.renderMySkillsPage(); break;
      case "requests": html = ps.renderRequestsPage(); break;
      case "messages": html = ps.renderMessagesPage(); break;
      case "sessions": html = ps.renderSessionsPage(); break;
      case "achievements": html = ps.renderAchievementsPage(); break;
      case "settings": html = ps.renderSettingsPage(); break;
      case "help-safety": html = ps.renderHelpSafetyPage(); break;
      default: html = pp.renderLandingPage();
    }

    root.innerHTML = html;
  }

  // Event delegation for clicks
  document.addEventListener("click", function (e) {
    var t = e.target;
    var navEl = t.closest("[data-nav]");
    if (navEl) {
      e.preventDefault();
      var target = navEl.getAttribute("data-nav");
      if (target === "profile") window.SkillSwap.uiState.viewedProfileId = null;
      navigate(target);
      return;
    }

    var scrollEl = t.closest("[data-scroll]");
    if (scrollEl) {
      var id = scrollEl.getAttribute("data-scroll");
      if (window.SkillSwap.uiState.currentPage !== "landing") {
        navigate("landing");
      }
      setTimeout(function () {
        var sec = document.getElementById(id);
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }

    if (t.closest("#landing-demo-btn") || t.closest("#cta-demo-btn") || t.closest("#fill-demo-login")) {
      loginAsDemo();
      return;
    }

    var pwBtn = t.closest("[data-toggle-pw]");
    if (pwBtn) {
      var input = document.getElementById(pwBtn.getAttribute("data-toggle-pw"));
      if (input) {
        input.type = input.type === "password" ? "text" : "password";
      }
      return;
    }

    if (t.closest("[data-close-modal]") || t.id === "modal-backdrop") {
      ui.closeModal();
      return;
    }

    if (t.closest("#open-sidebar-btn")) {
      window.SkillSwap.uiState.mobileSidebarOpen = true;
      render();
      return;
    }
    if (t.closest("#close-sidebar-btn") || t.id === "sidebar-overlay") {
      window.SkillSwap.uiState.mobileSidebarOpen = false;
      render();
      return;
    }

    if (t.closest("#notif-toggle-btn")) {
      window.SkillSwap.uiState.notifOpen = !window.SkillSwap.uiState.notifOpen;
      render();
      return;
    }
    if (t.closest("#mark-all-notifs")) {
      window.SkillSwap.appState.notifications.forEach(function (n) { n.read = true; });
      persist();
      render();
      return;
    }
    var notifItem = t.closest("[data-notif-nav]");
    if (notifItem) {
      var nid = notifItem.getAttribute("data-notif-id");
      var found = window.SkillSwap.appState.notifications.find(function (n) { return n.id === nid; });
      if (found) found.read = true;
      persist();
      navigate(notifItem.getAttribute("data-notif-nav"));
      return;
    }

    if (t.closest("#logout-btn")) {
      ui.confirmDialog("Log Out", "Are you sure you want to log out of your SkillSwap demo session?", "Log Out", false, function () {
        window.SkillSwap.appState.currentUserId = null;
        persist();
        ui.showToast("You have been logged out.", "info");
        navigate("landing");
      });
      return;
    }

    // Explore category links
    var expCat = t.closest("[data-explore-cat]");
    if (expCat) {
      window.SkillSwap.uiState.exploreFilters.category = expCat.getAttribute("data-explore-cat");
      navigate("explore");
      return;
    }
    var expCatFilter = t.closest("[data-explore-cat-filter]");
    if (expCatFilter) {
      window.SkillSwap.uiState.exploreFilters.category = expCatFilter.getAttribute("data-explore-cat-filter");
      render();
      return;
    }
    if (t.closest("#reset-explore-filters")) {
      window.SkillSwap.uiState.exploreFilters = { query: "", category: "All", level: "All", method: "All" };
      render();
      return;
    }

    // Matches filter
    var mf = t.closest("[data-match-filter]");
    if (mf) {
      window.SkillSwap.uiState.onlyMutualMatches = mf.getAttribute("data-match-filter") === "mutual";
      render();
      return;
    }

    // View profile
    var vp = t.closest("[data-view-profile]");
    if (vp) {
      window.SkillSwap.uiState.viewedProfileId = vp.getAttribute("data-view-profile");
      navigate("profile");
      return;
    }

    // Skill modals & delete
    var openSk = t.closest("[data-open-skill-modal]");
    if (openSk) {
      openSkillModal(openSk.getAttribute("data-open-skill-modal"), null);
      return;
    }
    var editSk = t.closest("[data-edit-skill]");
    if (editSk) {
      openSkillModal(editSk.getAttribute("data-skill-kind"), editSk.getAttribute("data-edit-skill"));
      return;
    }
    var delSk = t.closest("[data-delete-skill]");
    if (delSk) {
      var sid = delSk.getAttribute("data-delete-skill");
      var skind = delSk.getAttribute("data-skill-kind");
      ui.confirmDialog("Delete Skill", "Remove this skill from your profile? Your match suggestions will recalculate immediately.", "Delete", true, function () {
        var user = window.SkillSwap.getCurrentUser();
        if (skind === "teach") {
          user.teachSkills = user.teachSkills.filter(function (s) { return s.id !== sid; });
        } else {
          user.learnSkills = user.learnSkills.filter(function (s) { return s.id !== sid; });
        }
        persist();
        ui.showToast("Skill removed.", "info");
        render();
      });
      return;
    }

    // Exchange request modal & actions
    var openReq = t.closest("[data-open-request]");
    if (openReq) {
      openRequestModal(openReq.getAttribute("data-open-request"), openReq.getAttribute("data-req-skill"));
      return;
    }
    var reqTab = t.closest("[data-req-tab]");
    if (reqTab) {
      window.SkillSwap.uiState.requestsTab = reqTab.getAttribute("data-req-tab");
      render();
      return;
    }
    var reqAct = t.closest("[data-req-action]");
    if (reqAct) {
      var action = reqAct.getAttribute("data-req-action");
      var rid = reqAct.getAttribute("data-req-id");
      var req = window.SkillSwap.appState.requests.find(function (r) { return r.id === rid; });
      if (!req) return;
      var user = window.SkillSwap.getCurrentUser();

      if (action === "accept") {
        req.status = "Accepted";
        user.learningPoints += 40;
        addActivity("Accepted exchange request for " + req.offeredSkill + " ↔ " + req.requestedSkill);
        // Ensure conversation exists
        var partnerId = req.fromUserId === user.id ? req.toUserId : req.fromUserId;
        if (!window.SkillSwap.appState.conversations.some(function (c) { return c.partnerId === partnerId; })) {
          window.SkillSwap.appState.conversations.unshift({
            id: storage.uid("conv"),
            partnerId: partnerId,
            skillContext: req.offeredSkill + " ↔ " + req.requestedSkill,
            unread: 0,
            messages: [{
              id: storage.uid("msg"),
              senderId: partnerId,
              type: "text",
              text: "Request accepted! Excited to start swapping " + req.offeredSkill + " and " + req.requestedSkill + ".",
              timestamp: storage.formatNowTime(),
              status: "Read"
            }]
          });
        }
        persist();
        ui.showToast("Exchange request accepted (+40 pts)!", "success");
        render();
      } else if (action === "complete") {
        req.status = "Completed";
        user.completedSwaps += 1;
        user.learningPoints += 100;
        addActivity("Completed skill exchange (" + req.offeredSkill + " ↔ " + req.requestedSkill + ")");
        evaluateAchievements();
        persist();
        ui.showToast("Exchange marked Completed (+100 pts)!", "success");
        render();
      } else if (action === "reject" || action === "cancel") {
        ui.confirmDialog(
          action === "reject" ? "Reject Request" : "Cancel Request",
          "Are you sure you want to " + action + " this exchange request?",
          action === "reject" ? "Reject" : "Cancel Request",
          true,
          function () {
            req.status = action === "reject" ? "Rejected" : "Cancelled";
            persist();
            ui.showToast("Request " + (action === "reject" ? "rejected" : "cancelled") + ".", "info");
            render();
          }
        );
      }
      return;
    }

    // Chat actions
    var openChat = t.closest("[data-open-chat]");
    if (openChat) {
      openOrCreateChat(openChat.getAttribute("data-open-chat"));
      return;
    }
    var selConv = t.closest("[data-select-conv]");
    if (selConv) {
      var cid = selConv.getAttribute("data-select-conv");
      var conv = window.SkillSwap.appState.conversations.find(function (c) { return c.id === cid; });
      if (conv) conv.unread = 0;
      window.SkillSwap.uiState.activeConvId = cid;
      window.SkillSwap.uiState.mobileChatThreadOpen = true;
      persist();
      render();
      return;
    }
    if (t.closest("#chat-back-list")) {
      window.SkillSwap.uiState.mobileChatThreadOpen = false;
      render();
      return;
    }
    if (t.closest("#toggle-emoji-btn")) {
      window.SkillSwap.uiState.emojiOpen = !window.SkillSwap.uiState.emojiOpen;
      render();
      return;
    }
    var emojiBtn = t.closest("[data-insert-emoji]");
    if (emojiBtn) {
      var em = emojiBtn.getAttribute("data-insert-emoji");
      window.SkillSwap.uiState.emojiOpen = false;
      var chatInput = document.getElementById("chat-text-input");
      var curVal = chatInput ? chatInput.value : "";
      render();
      var freshInput = document.getElementById("chat-text-input");
      if (freshInput) {
        freshInput.value = curVal + em;
        freshInput.focus();
      }
      return;
    }
    if (t.closest("#toggle-voice-btn")) {
      window.SkillSwap.uiState.voiceDraftOpen = !window.SkillSwap.uiState.voiceDraftOpen;
      render();
      return;
    }
    if (t.closest("#cancel-voice-note-btn")) {
      window.SkillSwap.uiState.voiceDraftOpen = false;
      render();
      return;
    }
    if (t.closest("#send-voice-note-btn")) {
      window.SkillSwap.uiState.voiceDraftOpen = false;
      appendChatMessage("voice", "Voice message recorded in offline demo (0:14)", {
        name: "Voice_Note_" + Date.now().toString().slice(-4) + ".voice",
        duration: "0:14",
        kind: "voice"
      });
      return;
    }

    // Sessions
    var sesTab = t.closest("[data-ses-tab]");
    if (sesTab) {
      window.SkillSwap.uiState.sessionsTab = sesTab.getAttribute("data-ses-tab");
      render();
      return;
    }
    var openSes = t.closest("[data-open-session-modal]");
    if (openSes) {
      openSessionModal(openSes.getAttribute("data-open-session-modal"));
      return;
    }
    var compSes = t.closest("[data-complete-session]");
    if (compSes) {
      openCompleteSessionModal(compSes.getAttribute("data-complete-session"));
      return;
    }
    var cancSes = t.closest("[data-cancel-session]");
    if (cancSes) {
      var sesId = cancSes.getAttribute("data-cancel-session");
      ui.confirmDialog("Cancel Session", "Cancel this upcoming learning session?", "Cancel Session", true, function () {
        var s = window.SkillSwap.appState.sessions.find(function (x) { return x.id === sesId; });
        if (s) s.status = "Cancelled";
        persist();
        ui.showToast("Session cancelled.", "info");
        render();
      });
      return;
    }

    // FAQ
    var faqBtn = t.closest("[data-faq-toggle]");
    if (faqBtn) {
      var idx = parseInt(faqBtn.getAttribute("data-faq-toggle"), 10);
      window.SkillSwap.uiState.openFaqIndex = window.SkillSwap.uiState.openFaqIndex === idx ? -1 : idx;
      render();
      return;
    }

    // Safety Block / Unblock / Report
    var blockBtn = t.closest("[data-block-user]");
    if (blockBtn) {
      var bid = blockBtn.getAttribute("data-block-user");
      var targetUser = window.SkillSwap.getUserById(bid);
      ui.confirmDialog("Block User", "Block " + (targetUser ? targetUser.fullName : "this user") + "? They will be hidden from your matches, explore, and messages.", "Block User", true, function () {
        if (window.SkillSwap.appState.blockedUserIds.indexOf(bid) === -1) {
          window.SkillSwap.appState.blockedUserIds.push(bid);
        }
        persist();
        ui.showToast("User blocked.", "info");
        navigate("matches");
      });
      return;
    }
    var unblockBtn = t.closest("[data-unblock-user]");
    if (unblockBtn) {
      var ubid = unblockBtn.getAttribute("data-unblock-user");
      window.SkillSwap.appState.blockedUserIds = window.SkillSwap.appState.blockedUserIds.filter(function (id) { return id !== ubid; });
      persist();
      ui.showToast("User unblocked.", "success");
      render();
      return;
    }
    var repBtn = t.closest("[data-report-user]");
    if (repBtn) {
      navigate("help-safety");
      return;
    }
    if (t.closest("#quick-block-selected")) {
      var sel = document.getElementById("rep-user");
      if (sel && sel.value) {
        var bTarget = window.SkillSwap.getUserById(sel.value);
        ui.confirmDialog("Block User", "Block " + (bTarget ? bTarget.fullName : "this member") + "?", "Block", true, function () {
          if (window.SkillSwap.appState.blockedUserIds.indexOf(sel.value) === -1) {
            window.SkillSwap.appState.blockedUserIds.push(sel.value);
          }
          persist();
          ui.showToast("Member blocked.", "info");
          render();
        });
      }
      return;
    }

    if (t.closest("#reset-demo-data")) {
      ui.confirmDialog("Reset Offline Demo", "Restore all sample users, skills, requests, messages, and sessions to their defaults?", "Reset Data", true, function () {
        var fresh = storage.buildInitialState();
        fresh.currentUserId = "user_alex";
        window.SkillSwap.appState = fresh;
        persist();
        ui.showToast("Demo data reset to defaults.", "success");
        navigate("dashboard");
      });
      return;
    }

    if (t.closest("#export-demo-json")) {
      var blob = new Blob([JSON.stringify(window.SkillSwap.appState, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "skillswap-offline-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      ui.showToast("Exported skillswap-offline-backup.json", "success");
      return;
    }
  });

  // Input & Change listeners
  document.addEventListener("input", function (e) {
    if (e.target.id === "explore-search") {
      window.SkillSwap.uiState.exploreFilters.query = e.target.value;
      render();
      var el = document.getElementById("explore-search");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    } else if (e.target.id === "chat-search-input") {
      window.SkillSwap.uiState.chatSearch = e.target.value;
      render();
      var cel = document.getElementById("chat-search-input");
      if (cel) {
        cel.focus();
        cel.setSelectionRange(cel.value.length, cel.value.length);
      }
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.id === "explore-level") {
      window.SkillSwap.uiState.exploreFilters.level = e.target.value;
      render();
    } else if (e.target.id === "explore-method") {
      window.SkillSwap.uiState.exploreFilters.method = e.target.value;
      render();
    } else if (e.target.id === "chat-file-input") {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var check = storage.validateAttachmentFile(file);
      if (!check.valid) {
        ui.showToast(check.error, "error");
        e.target.value = "";
        return;
      }
      var label = check.kind === "video" ? "Shared a recorded video clip" : "Shared a learning document";
      appendChatMessage(check.kind, label, {
        name: check.name,
        size: check.size,
        kind: check.kind
      });
    }
  });

  // Form submissions
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;

    if (form.id === "login-form") {
      var email = (document.getElementById("login-email").value || "").trim().toLowerCase();
      var pw = document.getElementById("login-password").value || "";
      var errEl = document.getElementById("login-error");
      var found = window.SkillSwap.appState.users.find(function (u) {
        return u.email.toLowerCase() === email && u.password === pw;
      });
      if (!found) {
        errEl.textContent = "Invalid email or password. Try alex@skillswap.demo / SkillSwap123! or click One-Click Demo Login.";
        errEl.classList.remove("hidden");
        return;
      }
      window.SkillSwap.appState.currentUserId = found.id;
      persist();
      ui.showToast("Welcome back, " + found.fullName + "!", "success");
      navigate("dashboard");
      return;
    }

    if (form.id === "register-form") {
      var name = document.getElementById("reg-name").value.trim();
      var rEmail = document.getElementById("reg-email").value.trim().toLowerCase();
      var loc = document.getElementById("reg-location").value.trim();
      var pw1 = document.getElementById("reg-pw").value;
      var pw2 = document.getElementById("reg-pw2").value;
      var bio = document.getElementById("reg-bio").value.trim();
      var rErr = document.getElementById("reg-error");

      if (name.length < 2 || !rEmail || rEmail.indexOf("@") === -1 || loc.length < 2 || bio.length < 10) {
        rErr.textContent = "Please complete all fields (valid email and a bio of at least 10 characters).";
        rErr.classList.remove("hidden");
        return;
      }
      if (pw1.length < 6) {
        rErr.textContent = "Password must be at least 6 characters.";
        rErr.classList.remove("hidden");
        return;
      }
      if (pw1 !== pw2) {
        rErr.textContent = "Passwords do not match.";
        rErr.classList.remove("hidden");
        return;
      }
      if (window.SkillSwap.appState.users.some(function (u) { return u.email.toLowerCase() === rEmail; })) {
        rErr.textContent = "An account with this email already exists in localStorage.";
        rErr.classList.remove("hidden");
        return;
      }

      var newUser = {
        id: storage.uid("user"),
        fullName: name,
        email: rEmail,
        password: pw1,
        location: loc,
        bio: bio,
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
      window.SkillSwap.appState.users.push(newUser);
      window.SkillSwap.appState.currentUserId = newUser.id;
      addActivity("Created SkillSwap offline profile (+50 pts)");
      persist();
      ui.showToast("Account created! Add your first skills to find matches.", "success");
      navigate("my-skills");
      return;
    }

    if (form.id === "profile-edit-form") {
      var user = window.SkillSwap.getCurrentUser();
      user.fullName = document.getElementById("prof-name").value.trim();
      user.location = document.getElementById("prof-location").value.trim();
      user.bio = document.getElementById("prof-bio").value.trim();
      evaluateAchievements();
      persist();
      ui.showToast("Profile updated!", "success");
      render();
      return;
    }

    if (form.id === "skill-modal-form") {
      var u = window.SkillSwap.getCurrentUser();
      var kind = form.getAttribute("data-kind");
      var editId = form.getAttribute("data-edit-id");
      var skName = document.getElementById("sk-name").value.trim();
      var skCat = document.getElementById("sk-cat").value;
      var skLevel = document.getElementById("sk-level").value;
      var skDesc = document.getElementById("sk-desc").value.trim();
      var methodBoxes = form.querySelectorAll('input[name="sk-methods"]:checked');
      var methods = Array.prototype.map.call(methodBoxes, function (b) { return b.value; });
      if (!skName || !skDesc) {
        ui.showToast("Please fill out skill name and description.", "error");
        return;
      }
      if (methods.length === 0) methods = ["Text"];

      var list = kind === "teach" ? u.teachSkills : u.learnSkills;
      if (editId) {
        var idx = list.findIndex(function (s) { return s.id === editId; });
        if (idx !== -1) {
          list[idx] = { id: editId, name: skName, category: skCat, level: skLevel, description: skDesc, methods: methods };
        }
        ui.showToast("Skill updated!", "success");
      } else {
        list.push({ id: storage.uid("sk"), name: skName, category: skCat, level: skLevel, description: skDesc, methods: methods });
        u.learningPoints += 25;
        addActivity("Added " + (kind === "teach" ? "teaching" : "learning") + " skill: " + skName + " (+25 pts)");
        ui.showToast("Added " + skName + " (+25 pts)!", "success");
      }
      evaluateAchievements();
      persist();
      ui.closeModal();
      render();
      return;
    }

    if (form.id === "send-request-form") {
      var me = window.SkillSwap.getCurrentUser();
      var partnerId = document.getElementById("req-partner").value;
      var offered = document.getElementById("req-offered").value;
      var wanted = document.getElementById("req-wanted").value.trim();
      var msg = document.getElementById("req-msg").value.trim();
      window.SkillSwap.appState.requests.unshift({
        id: storage.uid("req"),
        fromUserId: me.id,
        toUserId: partnerId,
        offeredSkill: offered,
        requestedSkill: wanted,
        message: msg,
        status: "Pending",
        createdAt: new Date().toISOString()
      });
      var partner = window.SkillSwap.getUserById(partnerId);
      addActivity("Sent exchange request to " + (partner ? partner.fullName : "peer") + " (" + offered + " ↔ " + wanted + ")");
      var matches = window.SkillSwap.matching.computeMatches(me, window.SkillSwap.appState.users, window.SkillSwap.appState.blockedUserIds);
      var mInfo = matches.find(function (m) { return m.user.id === partnerId; });
      if (mInfo && mInfo.isMutual) {
        unlockBadge("mutual_matchmaker", "Connected with a mutual skill match");
      }
      persist();
      ui.closeModal();
      ui.showToast("Exchange request sent!", "success");
      window.SkillSwap.uiState.requestsTab = "sent";
      navigate("requests");
      return;
    }

    if (form.id === "chat-send-form") {
      var inputEl = document.getElementById("chat-text-input");
      var txt = inputEl ? inputEl.value.trim() : "";
      if (!txt) return;
      appendChatMessage("text", txt, null);
      return;
    }

    if (form.id === "create-session-form") {
      var sPartner = document.getElementById("ses-partner").value;
      var sRole = document.getElementById("ses-role").value;
      var sSkill = document.getElementById("ses-skill").value.trim();
      var sMethod = document.getElementById("ses-method").value;
      var sDate = document.getElementById("ses-date").value;
      var sTime = document.getElementById("ses-time").value;
      var sDur = document.getElementById("ses-dur").value;
      var sNotes = document.getElementById("ses-notes").value.trim();

      window.SkillSwap.appState.sessions.unshift({
        id: storage.uid("ses"),
        partnerId: sPartner,
        skill: sSkill,
        role: sRole,
        date: sDate,
        time: sTime,
        duration: sDur,
        method: sMethod,
        notes: sNotes,
        status: "Upcoming",
        rating: null,
        feedback: ""
      });
      addActivity("Scheduled " + sSkill + " session on " + sDate);
      persist();
      ui.closeModal();
      ui.showToast("Learning session scheduled!", "success");
      window.SkillSwap.uiState.sessionsTab = "Upcoming";
      navigate("sessions");
      return;
    }

    if (form.id === "complete-session-form") {
      var sesId = form.getAttribute("data-session-id");
      var rating = parseInt(document.getElementById("rate-stars").value, 10);
      var fb = document.getElementById("rate-feedback").value.trim();
      var ses = window.SkillSwap.appState.sessions.find(function (s) { return s.id === sesId; });
      if (ses) {
        ses.status = "Completed";
        ses.rating = rating;
        ses.feedback = fb;
        var meUser = window.SkillSwap.getCurrentUser();
        meUser.learningPoints += 75;
        meUser.streakDays = Math.min(7, meUser.streakDays + 1);
        addActivity("Completed " + ses.skill + " session & left " + rating + "★ rating (+75 pts)");
        evaluateAchievements();
        persist();
      }
      ui.closeModal();
      ui.showToast("Session completed! +75 Learning Points.", "success");
      window.SkillSwap.uiState.sessionsTab = "Completed";
      render();
      return;
    }

    if (form.id === "settings-form") {
      var cur = window.SkillSwap.getCurrentUser();
      cur.privacy = {
        profileVisibility: document.getElementById("set-visibility").value,
        showLocation: document.getElementById("set-show-loc").checked,
        allowNonMatchMessages: document.getElementById("set-allow-msg").checked
      };
      cur.notifications = {
        requests: document.getElementById("set-notif-req").checked,
        sessions: document.getElementById("set-notif-ses").checked,
        messages: true,
        achievements: document.getElementById("set-notif-ach").checked
      };
      persist();
      ui.showToast("Privacy & notification settings saved.", "success");
      return;
    }

    if (form.id === "safety-report-form") {
      var repTarget = document.getElementById("rep-user").value;
      var repReason = document.getElementById("rep-reason").value;
      var repDetails = document.getElementById("rep-details").value.trim();
      window.SkillSwap.appState.reports.unshift({
        id: storage.uid("rep"),
        targetUserId: repTarget,
        reason: repReason,
        details: repDetails,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      persist();
      ui.showToast("Safety report recorded locally.", "success");
      render();
      return;
    }
  });

  document.addEventListener("DOMContentLoaded", render);
})();
