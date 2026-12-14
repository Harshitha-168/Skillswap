(function () {
  window.SkillSwap = window.SkillSwap || {};

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function avatarHtml(user, sizeClass) {
    var initials = window.SkillSwap.storage.getInitials(user && user.fullName);
    var bg = (user && user.avatarColor) || "#6C4CF1";
    return '<div class="avatar ' + (sizeClass || "") + '" style="background:' + esc(bg) + '">' + esc(initials) + "</div>";
  }

  function levelBadge(level) {
    var cls = level === "Advanced" ? "badge-purple" : (level === "Intermediate" ? "badge-blue" : "badge-success");
    return '<span class="badge ' + cls + '">' + esc(level) + "</span>";
  }

  function methodIcon(method) {
    var ic = window.SkillSwap.icons;
    if (method === "Voice Message") return ic.mic(13);
    if (method === "Documents") return ic.file(13);
    if (method === "Recorded Videos") return ic.video(13);
    return ic.message(13);
  }

  function methodBadges(methods) {
    return (methods || []).map(function (m) {
      return '<span class="badge badge-neutral">' + methodIcon(m) + " " + esc(m) + "</span>";
    }).join(" ");
  }

  function showToast(message, type) {
    var stack = document.getElementById("toast-stack");
    if (!stack) return;
    var el = document.createElement("div");
    el.className = "toast " + (type || "info");
    var ic = window.SkillSwap.icons;
    el.innerHTML = (type === "error" ? ic.x(16) : ic.check(16)) + "<span>" + esc(message) + "</span>";
    stack.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function openModal(title, bodyHtml) {
    var root = document.getElementById("modal-root");
    if (!root) return;
    var ic = window.SkillSwap.icons;
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
      '  <div class="modal-box" role="dialog" aria-modal="true">' +
      '    <div class="modal-header">' +
      '      <h3 style="margin:0;font-size:1.18rem;font-weight:800;">' + esc(title) + "</h3>" +
      '      <button class="icon-btn" type="button" data-close-modal aria-label="Close modal">' + ic.x(16) + "</button>" +
      "    </div>" +
      '    <div class="modal-body">' + bodyHtml + "</div>" +
      "  </div>" +
      "</div>";
    root.classList.remove("hidden");
  }

  function closeModal() {
    var root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = "";
    root.classList.add("hidden");
  }

  function confirmDialog(title, message, confirmLabel, danger, onConfirm) {
    var btnCls = danger ? "btn-danger" : "btn-primary";
    openModal(
      title,
      '<p class="text-muted" style="margin-top:0;">' + esc(message) + "</p>" +
      '<div class="flex justify-between gap-3 mt-6" style="justify-content:flex-end;">' +
      '  <button class="btn btn-outline" type="button" data-close-modal>Cancel</button>' +
      '  <button class="btn ' + btnCls + '" type="button" id="confirm-modal-action">' + esc(confirmLabel || "Confirm") + "</button>" +
      "</div>"
    );
    var btn = document.getElementById("confirm-modal-action");
    if (btn) {
      btn.addEventListener("click", function () {
        closeModal();
        if (typeof onConfirm === "function") onConfirm();
      });
    }
  }

  function renderPublicNavbar(activePage) {
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var loggedIn = !!state.currentUserId;
    return (
      '<header class="public-nav">' +
      '  <div class="container public-nav-inner">' +
      '    <a href="#landing" class="brand-mark" data-nav="landing">' +
      '      <img src="assets/logo.svg" alt="SkillSwap Logo">' +
      '      <div>SkillSwap<span class="brand-sub">Learn One. Teach One.</span></div>' +
      "    </a>" +
      '    <nav class="nav-links">' +
      '      <button type="button" class="nav-link" data-scroll="how-it-works">How It Works</button>' +
      '      <button type="button" class="nav-link" data-scroll="popular-skills">Popular Skills</button>' +
      '      <button type="button" class="nav-link ' + (activePage === "explore" ? "active" : "") + '" data-nav="explore">Explore Skills</button>' +
      '      <button type="button" class="nav-link ' + (activePage === "help-safety" ? "active" : "") + '" data-nav="help-safety">Safety</button>' +
      "    </nav>" +
      '    <div class="flex items-center gap-2">' +
      (loggedIn
        ? '<button type="button" class="btn btn-primary btn-sm" data-nav="dashboard">' + ic.home(15) + " Go to Dashboard</button>"
        : '<button type="button" class="btn btn-ghost btn-sm" data-nav="login">Log In</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-nav="register">Get Started</button>') +
      "    </div>" +
      "  </div>" +
      "</header>"
    );
  }

  function renderFooter() {
    return (
      '<footer class="site-footer">' +
      '  <div class="container">' +
      '    <div class="footer-grid">' +
      '      <div>' +
      '        <div class="brand-mark" style="color:#FFFFFF;">' +
      '          <img src="assets/logo.svg" alt="SkillSwap">' +
      '          <div>SkillSwap<span class="brand-sub" style="color:#C9BBFF;">Learn One. Teach One.</span></div>' +
      "        </div>" +
      '        <p class="text-sm mt-3" style="color:#A9ACCE;max-width:300px;">A peer-to-peer skill exchange community where knowledge flows freely—zero fees, mutual growth, and flexible async learning.</p>' +
      '        <span class="badge badge-purple mt-2">Offline Demo Ready • No Internet Needed</span>' +
      "      </div>" +
      '      <div>' +
      '        <h4 class="footer-heading">Platform</h4>' +
      '        <button type="button" class="footer-link" data-nav="landing">Home</button>' +
      '        <button type="button" class="footer-link" data-nav="explore">Explore Skills</button>' +
      '        <button type="button" class="footer-link" data-nav="matches">Find Skill Matches</button>' +
      '        <button type="button" class="footer-link" data-nav="achievements">Achievements</button>' +
      "      </div>" +
      '      <div>' +
      '        <h4 class="footer-heading">Account</h4>' +
      '        <button type="button" class="footer-link" data-nav="login">Log In / Demo Account</button>' +
      '        <button type="button" class="footer-link" data-nav="register">Create Free Account</button>' +
      '        <button type="button" class="footer-link" data-nav="dashboard">User Dashboard</button>' +
      '        <button type="button" class="footer-link" data-nav="settings">Settings & Privacy</button>' +
      "      </div>" +
      '      <div>' +
      '        <h4 class="footer-heading">Trust & Safety</h4>' +
      '        <button type="button" class="footer-link" data-nav="help-safety">Help & Safety Center</button>' +
      '        <button type="button" class="footer-link" data-nav="help-safety">Report or Block a User</button>' +
      '        <button type="button" class="footer-link" data-nav="help-safety">Safe File Sharing Policy</button>' +
      "      </div>" +
      "    </div>" +
      '    <div class="flex justify-between items-center flex-wrap gap-3 mt-6 text-xs" style="color:#8F93B8;">' +
      '      <span>© 2026 SkillSwap — Learn One. Teach One. Offline Preview Build.</span>' +
      '      <span>Demo data persists locally in browser localStorage.</span>' +
      "    </div>" +
      "  </div>" +
      "</footer>"
    );
  }

  function renderAppShell(activePage, innerHtml, pageTitle) {
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var ic = window.SkillSwap.icons;

    var pendingIncoming = state.requests.filter(function (r) {
      return r.toUserId === user.id && r.status === "Pending";
    }).length;
    var unreadMsgs = state.conversations.reduce(function (acc, c) { return acc + (c.unread || 0); }, 0);
    var upcomingSessions = state.sessions.filter(function (s) { return s.status === "Upcoming"; }).length;
    var unreadNotifs = state.notifications.filter(function (n) { return !n.read; }).length;

    var navItems = [
      { section: "Overview" },
      { id: "dashboard", label: "Dashboard", icon: ic.home(18) },
      { id: "explore", label: "Explore Skills", icon: ic.compass(18) },
      { id: "matches", label: "Find Skill Matches", icon: ic.sparkles(18) },
      { section: "My Exchange" },
      { id: "my-skills", label: "My Skills", icon: ic.book(18) },
      { id: "requests", label: "Exchange Requests", icon: ic.swap(18), badge: pendingIncoming },
      { id: "messages", label: "Messages", icon: ic.message(18), badge: unreadMsgs },
      { id: "sessions", label: "Learning Sessions", icon: ic.calendar(18), badge: upcomingSessions },
      { section: "Growth & Account" },
      { id: "achievements", label: "Achievements", icon: ic.award(18) },
      { id: "profile", label: "User Profile", icon: ic.user(18) },
      { id: "settings", label: "Settings", icon: ic.settings(18) },
      { id: "help-safety", label: "Help & Safety", icon: ic.shield(18) }
    ];

    var sidebarHtml = navItems.map(function (item) {
      if (item.section) {
        return '<div class="sidebar-section-label">' + esc(item.section) + "</div>";
      }
      var active = activePage === item.id ? " active" : "";
      var pill = item.badge ? '<span class="sidebar-pill">' + item.badge + "</span>" : "";
      return (
        '<button type="button" class="sidebar-item' + active + '" data-nav="' + item.id + '">' +
        '  <span class="sidebar-item-left">' + item.icon + "<span>" + esc(item.label) + "</span></span>" +
        pill +
        "</button>"
      );
    }).join("");

    var notifDropdown = "";
    if (window.SkillSwap.uiState.notifOpen) {
      notifDropdown =
        '<div class="notif-popover">' +
        '  <div class="flex justify-between items-center" style="padding:13px 16px;border-bottom:1px solid var(--border);">' +
        '    <strong class="text-sm">Notifications</strong>' +
        '    <button type="button" class="btn btn-ghost btn-sm" id="mark-all-notifs">Mark all read</button>' +
        "  </div>" +
        '  <div style="max-height:300px;overflow-y:auto;">' +
        (state.notifications.length === 0
          ? '<p class="text-sm text-muted" style="padding:18px;text-align:center;">No notifications yet.</p>'
          : state.notifications.map(function (n) {
              return (
                '<button type="button" class="chat-thread-item" data-notif-nav="' + esc(n.targetPage) + '" data-notif-id="' + esc(n.id) + '" style="border-bottom:1px solid var(--border);border-radius:0;background:' + (n.read ? "#FFFFFF" : "#F7F4FF") + ';">' +
                '  <div style="text-align:left;width:100%;">' +
                '    <div class="flex justify-between items-center"><strong class="text-xs">' + esc(n.title) + '</strong><span class="text-xs text-muted">' + esc(n.time) + "</span></div>" +
                '    <div class="text-xs text-muted mt-1">' + esc(n.body) + "</div>" +
                "  </div>" +
                "</button>"
              );
            }).join("")) +
        "  </div>" +
        "</div>";
    }

    return (
      '<div class="app-shell">' +
      '  <div class="sidebar-overlay ' + (window.SkillSwap.uiState.mobileSidebarOpen ? "open" : "") + '" id="sidebar-overlay"></div>' +
      '  <aside class="sidebar ' + (window.SkillSwap.uiState.mobileSidebarOpen ? "open" : "") + '">' +
      '    <div class="sidebar-header">' +
      '      <a href="#landing" class="brand-mark" data-nav="landing">' +
      '        <img src="assets/logo.svg" alt="SkillSwap" style="width:32px;height:32px;">' +
      '        <div>SkillSwap<span class="brand-sub">Offline Demo</span></div>' +
      "      </a>" +
      '      <button type="button" class="icon-btn mobile-menu-btn" id="close-sidebar-btn" aria-label="Close menu">' + ic.x(16) + "</button>" +
      "    </div>" +
      '    <nav class="sidebar-nav">' + sidebarHtml + "</nav>" +
      '    <div class="sidebar-footer">' +
      '      <div class="flex items-center gap-2 mb-2" style="padding:4px 6px;">' +
      avatarHtml(user, "avatar-sm") +
      '        <div style="min-width:0;flex:1;">' +
      '          <div class="text-sm font-bold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(user.fullName) + "</div>" +
      '          <div class="text-xs text-muted">' + user.learningPoints + " pts • " + user.streakDays + "d streak</div>" +
      "        </div>" +
      "      </div>" +
      '      <button type="button" class="btn btn-outline btn-sm w-full" id="logout-btn">' + ic.logout(15) + " Log Out</button>" +
      "    </div>" +
      "  </aside>" +
      '  <div class="app-main">' +
      '    <header class="topbar">' +
      '      <div class="topbar-left">' +
      '        <button type="button" class="icon-btn mobile-menu-btn" id="open-sidebar-btn" aria-label="Open menu">' + ic.menu(18) + "</button>" +
      '        <div>' +
      '          <div class="font-bold" style="font-size:1.02rem;">' + esc(pageTitle) + "</div>" +
      '          <div class="text-xs text-muted">Zero-money peer skill exchange</div>' +
      "        </div>" +
      "      </div>" +
      '      <div class="flex items-center gap-2" style="position:relative;">' +
      '        <button type="button" class="btn btn-secondary btn-sm" data-nav="landing">' + ic.globe(15) + ' <span class="hide-xs">Landing</span></button>' +
      '        <button type="button" class="btn btn-primary btn-sm" data-nav="matches">' + ic.sparkles(15) + ' <span class="hide-xs">Smart Match</span></button>' +
      '        <button type="button" class="icon-btn" id="notif-toggle-btn" aria-label="Notifications">' +
      ic.bell(18) +
      (unreadNotifs > 0 ? '<span style="position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:var(--primary);border:2px solid #fff;"></span>' : "") +
      "        </button>" +
      notifDropdown +
      "      </div>" +
      "    </header>" +
      '    <main class="page-content">' + innerHtml + "</main>" +
      "  </div>" +
      "</div>"
    );
  }

  window.SkillSwap.ui = {
    esc: esc,
    avatarHtml: avatarHtml,
    levelBadge: levelBadge,
    methodIcon: methodIcon,
    methodBadges: methodBadges,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    renderPublicNavbar: renderPublicNavbar,
    renderFooter: renderFooter,
    renderAppShell: renderAppShell
  };
})();
