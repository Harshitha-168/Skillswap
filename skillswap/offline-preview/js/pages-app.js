(function () {
  window.SkillSwap = window.SkillSwap || {};

  function renderDashboardPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var completion = window.SkillSwap.storage.calculateProfileCompletion(user);
    var matches = window.SkillSwap.matching.computeMatches(user, state.users, state.blockedUserIds);
    var topMatches = matches.slice(0, 3);

    var pendingReqs = state.requests.filter(function (r) {
      return (r.toUserId === user.id || r.fromUserId === user.id) && r.status === "Pending";
    });
    var upcomingSessions = state.sessions.filter(function (s) { return s.status === "Upcoming"; });
    var completedSessions = state.sessions.filter(function (s) { return s.status === "Completed"; });

    var hours = user.weeklyHours || [1.0, 1.5, 0.8, 2.0, 1.4, 0.6, 1.1];
    var maxH = Math.max.apply(null, hours.concat([2.5]));
    var dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    var totalHours = hours.reduce(function (a, b) { return a + b; }, 0).toFixed(1);

    var teachCount = (user.teachSkills || []).length;
    var learnCount = (user.learnSkills || []).length;
    var totalSkills = Math.max(1, teachCount + learnCount);
    var teachPct = Math.round((teachCount / totalSkills) * 100);

    var inner =
      '<div class="welcome-banner">' +
      '  <div>' +
      '    <span class="badge" style="background:rgba(255,255,255,0.18);color:#FFFFFF;">' + ic.flame(14) + " " + user.streakDays + "-Day Learning Streak</span>" +
      '    <h1 style="margin:10px 0 6px;font-size:1.7rem;">Welcome back, ' + ui.esc(user.fullName.split(" ")[0]) + "!</h1>" +
      '    <p style="margin:0;color:#DFD7FF;max-width:520px;">You have ' + pendingReqs.length + " pending exchange request(s) and " + upcomingSessions.length + " upcoming learning session(s) this week.</p>" +
      "  </div>" +
      '  <div class="flex flex-wrap gap-2">' +
      '    <button type="button" class="btn" style="background:#FFFFFF;color:var(--dark-purple);" data-nav="matches">' + ic.sparkles(16) + " Find Matches</button>" +
      '    <button type="button" class="btn" style="background:rgba(255,255,255,0.16);color:#FFFFFF;border-color:rgba(255,255,255,0.28);" data-nav="my-skills">' + ic.plus(16) + " Add Skill</button>" +
      "  </div>" +
      "</div>" +

      '<div class="card mb-4">' +
      '  <div class="flex justify-between items-center flex-wrap gap-3">' +
      '    <div>' +
      '      <strong style="font-size:0.98rem;">Profile Completion: ' + completion + "%</strong>" +
      '      <div class="text-xs text-muted mt-1">' + (completion === 100 ? "Awesome! Your profile is complete and prioritized in Smart Matches." : "Add a bio, location, and at least 1 teach & learn skill to hit 100%.") + "</div>" +
      "    </div>" +
      '    <button type="button" class="btn btn-secondary btn-sm" data-nav="profile">Edit Profile</button>' +
      "  </div>" +
      '  <div class="progress-track mt-3"><div class="progress-fill" style="width:' + completion + '%;"></div></div>' +
      "</div>" +

      '<div class="grid-4 mb-4">' +
      '  <div class="stat-card"><div class="stat-icon" style="background:var(--light-purple);color:var(--primary);">' + ic.book(22) + '</div><div><div class="stat-value">' + teachCount + '</div><div class="stat-label">Skills I Teach</div></div></div>' +
      '  <div class="stat-card"><div class="stat-icon" style="background:var(--light-blue);color:var(--blue);">' + ic.compass(22) + '</div><div><div class="stat-value">' + learnCount + '</div><div class="stat-label">Skills I Want to Learn</div></div></div>' +
      '  <div class="stat-card"><div class="stat-icon" style="background:var(--warning-bg);color:var(--warning);">' + ic.swap(22) + '</div><div><div class="stat-value">' + pendingReqs.length + '</div><div class="stat-label">Pending Requests</div></div></div>' +
      '  <div class="stat-card"><div class="stat-icon" style="background:var(--success-bg);color:var(--success);">' + ic.award(22) + '</div><div><div class="stat-value">' + user.learningPoints + '</div><div class="stat-label">Learning Points</div></div></div>' +
      "</div>" +

      '<div class="grid-2 mb-4">' +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Weekly Learning & Teaching Hours</h3><span class="badge badge-purple">' + totalHours + " hrs this week</span></div>" +
      '    <div class="chart-bars">' +
      hours.map(function (h, idx) {
        var pct = Math.max(12, Math.round((h / maxH) * 100));
        return (
          '<div class="chart-bar-col">' +
          '  <span class="text-xs font-bold" style="color:var(--primary);">' + h + "h</span>" +
          '  <div class="chart-bar" style="height:' + pct + '%;" title="' + dayLabels[idx] + ": " + h + ' hrs"></div>' +
          '  <span class="text-xs text-muted">' + dayLabels[idx] + "</span>" +
          "</div>"
        );
      }).join("") +
      "    </div>" +
      "  </div>" +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Skill Balance & Progress</h3><span class="badge badge-blue">' + state.unlockedBadges.length + " Badges Earned</span></div>" +
      '    <div class="flex items-center gap-6 flex-wrap">' +
      '      <svg width="128" height="128" viewBox="0 0 120 120">' +
      '        <circle cx="60" cy="60" r="46" fill="none" stroke="#EEF0F8" stroke-width="14"/>' +
      '        <circle cx="60" cy="60" r="46" fill="none" stroke="#6C4CF1" stroke-width="14" stroke-dasharray="' + Math.round(2.89 * teachPct) + ' 289" stroke-linecap="round" transform="rotate(-90 60 60)"/>' +
      '        <text x="60" y="57" text-anchor="middle" font-size="18" font-weight="800" fill="#20213A">' + (teachCount + learnCount) + "</text>" +
      '        <text x="60" y="74" text-anchor="middle" font-size="10" fill="#626684">Total Skills</text>' +
      "      </svg>" +
      '      <div style="flex:1;min-width:180px;">' +
      '        <div class="flex justify-between text-xs font-bold mb-1"><span>Skills I Teach (' + teachCount + ")</span><span>" + teachPct + "%</span></div>" +
      '        <div class="progress-track mb-3"><div class="progress-fill" style="width:' + teachPct + '%;"></div></div>' +
      '        <div class="flex justify-between text-xs font-bold mb-1"><span>Skills to Learn (' + learnCount + ")</span><span>" + (100 - teachPct) + "%</span></div>" +
      '        <div class="progress-track mb-3"><div class="progress-fill" style="width:' + (100 - teachPct) + '%;background:var(--blue);"></div></div>' +
      '        <div class="text-xs text-muted">Upcoming Sessions: <strong>' + upcomingSessions.length + "</strong> • Completed: <strong>" + completedSessions.length + "</strong></div>" +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>" +

      '<div class="grid-2 mb-4">' +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Suggested Mutual Matches</h3><button type="button" class="btn btn-ghost btn-sm" data-nav="matches">See All →</button></div>' +
      '    <div class="flex flex-col gap-3">' +
      (topMatches.length === 0
        ? '<p class="text-sm text-muted">Add teach and learn skills in My Skills to unlock smart matches.</p>'
        : topMatches.map(function (m) {
            var offer = (m.user.teachSkills[0] && m.user.teachSkills[0].name) || "Skill";
            var want = (m.user.learnSkills[0] && m.user.learnSkills[0].name) || "Skill";
            return (
              '<div class="flex items-center justify-between gap-3" style="padding:12px;border:1px solid var(--border);border-radius:14px;">' +
              '  <div class="flex items-center gap-3">' +
              ui.avatarHtml(m.user, "avatar-sm") +
              '    <div>' +
              '      <div class="font-bold text-sm">' + ui.esc(m.user.fullName) + " " + (m.isMutual ? '<span class="badge badge-success">Mutual</span>' : "") + "</div>" +
              '      <div class="text-xs text-muted">Offers: ' + ui.esc(offer) + " • Wants: " + ui.esc(want) + "</div>" +
              "    </div>" +
              "  </div>" +
              '  <div class="flex items-center gap-2">' +
              '    <span class="badge badge-purple">' + m.matchPercent + "%</span>" +
              '    <button type="button" class="btn btn-primary btn-sm" data-open-request="' + ui.esc(m.user.id) + '">Swap</button>' +
              "  </div>" +
              "</div>"
            );
          }).join("")) +
      "    </div>" +
      "  </div>" +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Upcoming Learning Sessions</h3><button type="button" class="btn btn-ghost btn-sm" data-nav="sessions">Manage →</button></div>' +
      '    <div class="flex flex-col gap-3">' +
      (upcomingSessions.length === 0
        ? '<p class="text-sm text-muted">No upcoming sessions yet. Schedule one from Learning Sessions!</p>'
        : upcomingSessions.slice(0, 3).map(function (s) {
            var partner = window.SkillSwap.getUserById(s.partnerId);
            return (
              '<div class="flex items-center justify-between gap-3" style="padding:12px;border:1px solid var(--border);border-radius:14px;">' +
              '  <div>' +
              '    <div class="font-bold text-sm">' + ui.esc(s.skill) + ' <span class="badge badge-blue">' + ui.esc(s.method) + "</span></div>" +
              '    <div class="text-xs text-muted mt-1">With ' + ui.esc(partner ? partner.fullName : "Peer") + " • " + ui.esc(s.date) + " at " + ui.esc(s.time) + "</div>" +
              "  </div>" +
              '  <span class="badge badge-purple">' + ui.esc(s.role) + "</span>" +
              "</div>"
            );
          }).join("")) +
      "    </div>" +
      "  </div>" +
      "</div>" +

      '<div class="grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Achievement Badges</h3><button type="button" class="btn btn-ghost btn-sm" data-nav="achievements">View All →</button></div>' +
      '    <div class="flex flex-wrap gap-2">' +
      window.SkillSwap.sampleData.BADGE_CATALOG.map(function (b) {
        var unlocked = state.unlockedBadges.some(function (u) { return u.badgeId === b.id; });
        return (
          '<span class="badge ' + (unlocked ? "badge-purple" : "badge-neutral") + '" style="padding:7px 13px;opacity:' + (unlocked ? "1" : "0.65") + ';">' +
          ic.award(14) + " " + ui.esc(b.title) + (unlocked ? " ✓" : " (Locked)") +
          "</span>"
        );
      }).join("") +
      "    </div>" +
      "  </div>" +
      '  <div class="card">' +
      '    <div class="card-header"><h3 class="card-title">Recent Activity</h3><span class="text-xs text-muted">Saved locally</span></div>' +
      '    <div class="flex flex-col gap-2">' +
      state.activities.slice(0, 4).map(function (a) {
        return '<div class="flex justify-between gap-2 text-sm" style="padding:7px 0;border-bottom:1px solid var(--border);"><span>' + ui.esc(a.text) + '</span><span class="text-xs text-muted" style="white-space:nowrap;">' + ui.esc(a.time) + "</span></div>";
      }).join("") +
      "    </div>" +
      "  </div>" +
      "</div>";

    return ui.renderAppShell("dashboard", inner, "Dashboard");
  }

  function renderExplorePage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var sd = window.SkillSwap.sampleData;
    var state = window.SkillSwap.appState;
    var currentUser = window.SkillSwap.getCurrentUser();
    var filters = window.SkillSwap.uiState.exploreFilters;

    var cards = [];
    state.users.forEach(function (member) {
      if (currentUser && member.id === currentUser.id) return;
      if (state.blockedUserIds.indexOf(member.id) !== -1) return;
      if (member.privacy && member.privacy.profileVisibility === "private") return;

      (member.teachSkills || []).forEach(function (skill) {
        var q = (filters.query || "").toLowerCase().trim();
        var matchQuery = !q ||
          skill.name.toLowerCase().indexOf(q) !== -1 ||
          skill.description.toLowerCase().indexOf(q) !== -1 ||
          member.fullName.toLowerCase().indexOf(q) !== -1 ||
          member.location.toLowerCase().indexOf(q) !== -1;
        var matchCat = filters.category === "All" || skill.category === filters.category;
        var matchLevel = filters.level === "All" || skill.level === filters.level;
        var matchMethod = filters.method === "All" || (skill.methods || []).indexOf(filters.method) !== -1;

        if (matchQuery && matchCat && matchLevel && matchMethod) {
          cards.push({ member: member, skill: skill });
        }
      });
    });

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Explore Skills</h1><p class="page-subtitle">Discover mentors offering real-world skills in exchange for what you know.</p></div>' +
      '  <div class="flex gap-2">' +
      (currentUser
        ? '<button type="button" class="btn btn-primary" data-nav="matches">' + ic.sparkles(16) + " View My Smart Matches</button>"
        : '<button type="button" class="btn btn-primary" data-nav="register">Join Free to Swap</button>') +
      "  </div>" +
      "</div>" +

      '<div class="card mb-4">' +
      '  <div class="grid-3" style="gap:12px;">' +
      '    <div class="input-with-icon has-left-icon">' +
      '      <span class="input-left-icon">' + ic.search(17) + "</span>" +
      '      <input type="text" class="form-control" id="explore-search" placeholder="Search skill, mentor, or city..." value="' + ui.esc(filters.query) + '">' +
      "    </div>" +
      '    <select class="form-control" id="explore-level">' +
      '      <option value="All">All Skill Levels</option>' +
      sd.SKILL_LEVELS.map(function (lv) {
        return '<option value="' + lv + '" ' + (filters.level === lv ? "selected" : "") + ">" + lv + "</option>";
      }).join("") +
      "    </select>" +
      '    <select class="form-control" id="explore-method">' +
      '      <option value="All">All Learning Methods</option>' +
      sd.LEARNING_METHODS.map(function (m) {
        return '<option value="' + m + '" ' + (filters.method === m ? "selected" : "") + ">" + m + "</option>";
      }).join("") +
      "    </select>" +
      "  </div>" +
      '  <div class="filter-pills mt-3">' +
      ["All"].concat(sd.SKILL_CATEGORIES).map(function (cat) {
        return '<button type="button" class="pill-btn ' + (filters.category === cat ? "active" : "") + '" data-explore-cat-filter="' + ui.esc(cat) + '">' + ui.esc(cat) + "</button>";
      }).join("") +
      "  </div>" +
      "</div>" +

      '<div class="text-sm text-muted mb-4">Showing <strong>' + cards.length + "</strong> skill offering(s)</div>" +

      (cards.length === 0
        ? '<div class="card" style="text-align:center;padding:42px;"><h3>No matching skills found</h3><p class="text-muted">Try clearing your search or choosing another category.</p><button type="button" class="btn btn-secondary" id="reset-explore-filters">Reset Filters</button></div>'
        : '<div class="grid-3">' +
          cards.map(function (item) {
            var m = item.member;
            var s = item.skill;
            var wants = (m.learnSkills || []).map(function (l) { return l.name; }).join(", ") || "Open to suggestions";
            return (
              '<div class="card card-hover flex-col justify-between">' +
              '  <div>' +
              '    <div class="flex justify-between items-center mb-2">' +
              '      <span class="badge badge-purple">' + ui.esc(s.category) + "</span>" +
              ui.levelBadge(s.level) +
              "    </div>" +
              '    <h3 style="margin:8px 0 6px;font-size:1.12rem;font-weight:800;">' + ui.esc(s.name) + "</h3>" +
              '    <p class="text-sm text-muted" style="margin-top:0;">' + ui.esc(s.description) + "</p>" +
              '    <div class="flex flex-wrap gap-1 mt-2">' + ui.methodBadges(s.methods) + "</div>" +
              "  </div>" +
              '  <div class="mt-4" style="padding-top:14px;border-top:1px solid var(--border);">' +
              '    <div class="flex items-center gap-2 mb-2">' +
              ui.avatarHtml(m, "avatar-sm") +
              '      <div><div class="text-sm font-bold">' + ui.esc(m.fullName) + '</div><div class="text-xs text-muted">' + ui.esc(m.location) + " • ★ " + m.rating + "</div></div>" +
              "    </div>" +
              '    <div class="text-xs text-muted mb-3"><strong>Wants to learn:</strong> ' + ui.esc(wants) + "</div>" +
              '    <div class="flex gap-2">' +
              '      <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-open-request="' + ui.esc(m.id) + '" data-req-skill="' + ui.esc(s.name) + '">Request Swap</button>' +
              '      <button type="button" class="btn btn-outline btn-sm" data-view-profile="' + ui.esc(m.id) + '">Profile</button>' +
              "    </div>" +
              "  </div>" +
              "</div>"
            );
          }).join("") +
          "</div>");

    if (currentUser) {
      return ui.renderAppShell("explore", inner, "Explore Skills");
    }
    return ui.renderPublicNavbar("explore") + '<main class="container" style="padding-top:34px;padding-bottom:60px;">' + inner + "</main>" + ui.renderFooter();
  }

  function renderMatchesPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var user = window.SkillSwap.getCurrentUser();
    var onlyMutual = window.SkillSwap.uiState.onlyMutualMatches;
    var allMatches = window.SkillSwap.matching.computeMatches(user, state.users, state.blockedUserIds);
    var shown = onlyMutual ? allMatches.filter(function (m) { return m.isMutual; }) : allMatches;

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Smart Skill Matches</h1><p class="page-subtitle">Automatically pairs what you teach with what others want to learn—and highlights 2-way Mutual Matches.</p></div>' +
      '  <div class="tabs">' +
      '    <button type="button" class="tab-btn ' + (!onlyMutual ? "active" : "") + '" data-match-filter="all">All Matches (' + allMatches.length + ")</button>" +
      '    <button type="button" class="tab-btn ' + (onlyMutual ? "active" : "") + '" data-match-filter="mutual">Mutual Matches (' + allMatches.filter(function (m) { return m.isMutual; }).length + ")</button>" +
      "  </div>" +
      "</div>" +

      '<div class="alert alert-info mb-4">' +
      ic.sparkles(18) +
      '<div><strong>Your Active Profile:</strong> Teaching <strong>' +
      ui.esc((user.teachSkills || []).map(function (s) { return s.name; }).join(", ") || "None yet") +
      "</strong> • Learning <strong>" +
      ui.esc((user.learnSkills || []).map(function (s) { return s.name; }).join(", ") || "None yet") +
      '</strong> <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 8px;" data-nav="my-skills">Update Skills →</button></div>' +
      "</div>" +

      (shown.length === 0
        ? '<div class="card" style="text-align:center;padding:42px;"><h3>No mutual matches found for current skills</h3><p class="text-muted">Try adding more skills you teach or want to learn, or switch to All Matches.</p><button type="button" class="btn btn-primary" data-nav="my-skills">Manage My Skills</button></div>'
        : '<div class="grid-2">' +
          shown.map(function (m) {
            var p = m.user;
            var locText = (p.privacy && p.privacy.showLocation === false) ? "Location hidden" : p.location;
            return (
              '<div class="card card-hover">' +
              '  <div class="flex justify-between items-center gap-3 mb-3">' +
              '    <div class="flex items-center gap-3">' +
              ui.avatarHtml(p) +
              '      <div>' +
              '        <div class="flex items-center gap-2 flex-wrap"><strong style="font-size:1.05rem;">' + ui.esc(p.fullName) + "</strong>" +
              (m.isMutual ? '<span class="badge badge-success">Mutual Match</span>' : (m.hasAnyMatch ? '<span class="badge badge-blue">Skill Match</span>' : '<span class="badge badge-neutral">Community</span>')) +
              "        </div>" +
              '        <div class="text-xs text-muted mt-1">' + ic.mapPin(12) + " " + ui.esc(locText) + " • ★ " + p.rating + " (" + p.completedSwaps + " swaps)</div>" +
              "      </div>" +
              "    </div>" +
              '    <div class="match-ring" style="--pct:' + m.matchPercent + ';"><span>' + m.matchPercent + "%</span></div>" +
              "  </div>" +
              '  <p class="text-sm text-muted">' + ui.esc(p.bio) + "</p>" +

              (m.isMutual
                ? '<div class="alert alert-success mb-3" style="padding:10px 12px;">' + ic.swap(16) +
                  '<div class="text-xs"><strong>2-Way Exchange Ready:</strong> They teach <strong>' + ui.esc(m.theyTeachMe[0].candidateSkill.name) +
                  "</strong> &amp; want <strong>" + ui.esc(m.iTeachThem[0].mySkill.name) + "</strong>!</div></div>"
                : "") +

              '  <div class="grid-2" style="gap:10px;">' +
              '    <div style="background:var(--light-purple);padding:11px;border-radius:12px;">' +
              '      <div class="text-xs font-bold" style="color:var(--dark-purple);">SKILLS OFFERED</div>' +
              (p.teachSkills || []).map(function (s) {
                return '<div class="text-xs mt-1"><strong>' + ui.esc(s.name) + "</strong> • " + ui.esc(s.level) + "</div>";
              }).join("") +
              "    </div>" +
              '    <div style="background:var(--light-blue);padding:11px;border-radius:12px;">' +
              '      <div class="text-xs font-bold" style="color:#1D4ED8;">SKILLS WANTED</div>' +
              (p.learnSkills || []).map(function (s) {
                return '<div class="text-xs mt-1"><strong>' + ui.esc(s.name) + "</strong> • " + ui.esc(s.level) + "</div>";
              }).join("") +
              "    </div>" +
              "  </div>" +

              '  <div class="flex flex-wrap gap-1 mt-3">' +
              (m.sharedMethods.length ? '<span class="text-xs text-muted" style="margin-right:4px;">Shared methods:</span>' + ui.methodBadges(m.sharedMethods) : "") +
              "  </div>" +

              '  <div class="flex flex-wrap gap-2 mt-4">' +
              '    <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-open-request="' + ui.esc(p.id) + '">' + ic.swap(15) + " Send Request</button>" +
              '    <button type="button" class="btn btn-secondary btn-sm" data-open-chat="' + ui.esc(p.id) + '">' + ic.message(15) + " Message</button>" +
              '    <button type="button" class="btn btn-outline btn-sm" data-view-profile="' + ui.esc(p.id) + '">Profile</button>' +
              "  </div>" +
              "</div>"
            );
          }).join("") +
          "</div>");

    return ui.renderAppShell("matches", inner, "Find Skill Matches");
  }

  function renderProfilePage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var state = window.SkillSwap.appState;
    var currentUser = window.SkillSwap.getCurrentUser();
    var targetId = window.SkillSwap.uiState.viewedProfileId || (currentUser && currentUser.id);
    var person = window.SkillSwap.getUserById(targetId) || currentUser;

    if (!person) {
      return window.SkillSwap.pagesPublic.renderLoginPage();
    }

    var isOwn = currentUser && person.id === currentUser.id;
    var completion = window.SkillSwap.storage.calculateProfileCompletion(person);

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">' + (isOwn ? "My Profile" : ui.esc(person.fullName) + "'s Profile") + '</h1><p class="page-subtitle">' + (isOwn ? "Keep your bio and location updated to attract better mutual matches." : "Peer profile & exchange details") + "</p></div>" +
      '  <div class="flex gap-2">' +
      (isOwn
        ? '<button type="button" class="btn btn-primary" data-nav="my-skills">' + ic.book(16) + " Manage My Skills</button>"
        : '<button type="button" class="btn btn-primary" data-open-request="' + ui.esc(person.id) + '">' + ic.swap(16) + " Send Exchange Request</button>" +
          '<button type="button" class="btn btn-secondary" data-open-chat="' + ui.esc(person.id) + '">' + ic.message(16) + " Message</button>" +
          '<button type="button" class="btn btn-outline" data-report-user="' + ui.esc(person.id) + '">' + ic.flag(15) + " Report</button>" +
          '<button type="button" class="btn btn-danger" data-block-user="' + ui.esc(person.id) + '">' + ic.ban(15) + " Block</button>") +
      "  </div>" +
      "</div>" +

      '<div class="grid-2">' +
      '  <div class="card">' +
      '    <div class="flex items-center gap-4 mb-4">' +
      ui.avatarHtml(person, "avatar-lg") +
      '      <div>' +
      '        <h2 style="margin:0;font-size:1.35rem;">' + ui.esc(person.fullName) + "</h2>" +
      '        <div class="text-sm text-muted mt-1">' + ic.mapPin(14) + " " + ui.esc(person.location) + " • ★ " + person.rating + " • " + person.completedSwaps + " swaps</div>" +
      '        <div class="flex gap-2 mt-2"><span class="badge badge-purple">' + person.learningPoints + ' pts</span><span class="badge badge-success">' + person.streakDays + "d streak</span></div>" +
      "      </div>" +
      "    </div>" +
      '    <p class="text-sm" style="line-height:1.6;">' + ui.esc(person.bio) + "</p>" +
      (isOwn
        ? '<div class="mt-4" style="padding-top:16px;border-top:1px solid var(--border);">' +
          '  <div class="flex justify-between text-xs font-bold mb-2"><span>Profile Completion</span><span>' + completion + "%</span></div>" +
          '  <div class="progress-track mb-4"><div class="progress-fill" style="width:' + completion + '%;"></div></div>' +
          '  <h3 class="card-title mb-2">Edit Personal Info</h3>' +
          '  <form id="profile-edit-form">' +
          '    <div class="form-group"><label class="form-label">Full Name</label><input class="form-control" id="prof-name" value="' + ui.esc(person.fullName) + '" required></div>' +
          '    <div class="form-group"><label class="form-label">Location</label><input class="form-control" id="prof-location" value="' + ui.esc(person.location) + '" required></div>' +
          '    <div class="form-group"><label class="form-label">Short Bio</label><textarea class="form-control" id="prof-bio" required>' + ui.esc(person.bio) + "</textarea></div>" +
          '    <button type="submit" class="btn btn-primary">Save Profile Changes</button>' +
          "  </form>" +
          "</div>"
        : "") +
      "  </div>" +

      '  <div class="flex flex-col gap-4">' +
      '    <div class="card">' +
      '      <div class="card-header"><h3 class="card-title">Skills Offered (Teaching)</h3><span class="badge badge-purple">' + (person.teachSkills || []).length + "</span></div>" +
      ((person.teachSkills || []).length === 0
        ? '<p class="text-sm text-muted">No teaching skills listed yet.</p>'
        : person.teachSkills.map(function (s) {
            return (
              '<div style="padding:12px;border:1px solid var(--border);border-radius:14px;margin-bottom:10px;">' +
              '  <div class="flex justify-between items-center"><strong>' + ui.esc(s.name) + "</strong>" + ui.levelBadge(s.level) + "</div>" +
              '  <p class="text-xs text-muted mt-1 mb-2">' + ui.esc(s.description) + "</p>" +
              '  <div class="flex flex-wrap gap-1">' + ui.methodBadges(s.methods) + "</div>" +
              "</div>"
            );
          }).join("")) +
      "    </div>" +

      '    <div class="card">' +
      '      <div class="card-header"><h3 class="card-title">Skills Wanted (Learning)</h3><span class="badge badge-blue">' + (person.learnSkills || []).length + "</span></div>" +
      ((person.learnSkills || []).length === 0
        ? '<p class="text-sm text-muted">No learning goals listed yet.</p>'
        : person.learnSkills.map(function (s) {
            return (
              '<div style="padding:12px;border:1px solid var(--border);border-radius:14px;margin-bottom:10px;">' +
              '  <div class="flex justify-between items-center"><strong>' + ui.esc(s.name) + "</strong>" + ui.levelBadge(s.level) + "</div>" +
              '  <p class="text-xs text-muted mt-1 mb-2">' + ui.esc(s.description) + "</p>" +
              '  <div class="flex flex-wrap gap-1">' + ui.methodBadges(s.methods) + "</div>" +
              "</div>"
            );
          }).join("")) +
      "    </div>" +
      "  </div>" +
      "</div>";

    if (currentUser) {
      return ui.renderAppShell("profile", inner, isOwn ? "User Profile" : person.fullName);
    }
    return ui.renderPublicNavbar("") + '<main class="container" style="padding-top:34px;padding-bottom:60px;">' + inner + "</main>" + ui.renderFooter();
  }

  function renderMySkillsPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var user = window.SkillSwap.getCurrentUser();

    function renderSkillList(list, kind) {
      if (!list || list.length === 0) {
        return '<div class="card" style="text-align:center;padding:30px;"><p class="text-muted">No skills added here yet.</p><button type="button" class="btn btn-primary btn-sm" data-open-skill-modal="' + kind + '">' + ic.plus(15) + " Add " + (kind === "teach" ? "Teaching" : "Learning") + " Skill</button></div>";
      }
      return list.map(function (s) {
        return (
          '<div class="card card-hover mb-2">' +
          '  <div class="flex justify-between items-start gap-3">' +
          '    <div>' +
          '      <div class="flex items-center gap-2 flex-wrap"><strong style="font-size:1.05rem;">' + ui.esc(s.name) + '</strong><span class="badge badge-neutral">' + ui.esc(s.category) + "</span>" + ui.levelBadge(s.level) + "</div>" +
          '      <p class="text-sm text-muted mt-2 mb-2">' + ui.esc(s.description) + "</p>" +
          '      <div class="flex flex-wrap gap-1">' + ui.methodBadges(s.methods) + "</div>" +
          "    </div>" +
          '    <div class="flex gap-1">' +
          '      <button type="button" class="icon-btn" title="Edit skill" data-edit-skill="' + ui.esc(s.id) + '" data-skill-kind="' + kind + '">' + ic.edit(15) + "</button>" +
          '      <button type="button" class="icon-btn" title="Delete skill" style="color:var(--danger);" data-delete-skill="' + ui.esc(s.id) + '" data-skill-kind="' + kind + '">' + ic.trash(15) + "</button>" +
          "    </div>" +
          "  </div>" +
          "</div>"
        );
      }).join("");
    }

    var inner =
      '<div class="page-header">' +
      '  <div><h1 class="page-title">My Skills</h1><p class="page-subtitle">Define what you teach and what you want to learn so Smart Matching finds ideal partners.</p></div>' +
      '  <div class="flex flex-wrap gap-2">' +
      '    <button type="button" class="btn btn-primary" data-open-skill-modal="teach">' + ic.plus(16) + " Add Skill I Teach</button>" +
      '    <button type="button" class="btn btn-secondary" data-open-skill-modal="learn">' + ic.plus(16) + " Add Skill to Learn</button>" +
      "  </div>" +
      "</div>" +
      '<div class="grid-2">' +
      '  <div>' +
      '    <div class="flex justify-between items-center mb-3"><h2 style="margin:0;font-size:1.15rem;">Skills I Teach (' + (user.teachSkills || []).length + ')</h2><span class="badge badge-purple">Offering</span></div>' +
      renderSkillList(user.teachSkills, "teach") +
      "  </div>" +
      '  <div>' +
      '    <div class="flex justify-between items-center mb-3"><h2 style="margin:0;font-size:1.15rem;">Skills I Want to Learn (' + (user.learnSkills || []).length + ')</h2><span class="badge badge-blue">Seeking</span></div>' +
      renderSkillList(user.learnSkills, "learn") +
      "  </div>" +
      "</div>";

    return ui.renderAppShell("my-skills", inner, "My Skills");
  }

  window.SkillSwap.pagesApp = {
    renderDashboardPage: renderDashboardPage,
    renderExplorePage: renderExplorePage,
    renderMatchesPage: renderMatchesPage,
    renderProfilePage: renderProfilePage,
    renderMySkillsPage: renderMySkillsPage
  };
})();
