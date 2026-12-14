(function () {
  window.SkillSwap = window.SkillSwap || {};
  var STORAGE_KEY = "skillswap_offline_state_v1";
  var memoryFallback = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeGetItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return memoryFallback;
    }
  }

  function safeSetItem(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {
      memoryFallback = val;
    }
  }

  function buildInitialState() {
    var sd = window.SkillSwap.sampleData;
    return {
      currentUserId: "user_alex", // null when logged out; starts logged in or on landing depending on view
      users: clone(sd.DEFAULT_USERS),
      requests: clone(sd.DEFAULT_REQUESTS),
      conversations: clone(sd.DEFAULT_CONVERSATIONS),
      sessions: clone(sd.DEFAULT_SESSIONS),
      notifications: clone(sd.DEFAULT_NOTIFICATIONS),
      activities: clone(sd.DEFAULT_ACTIVITIES),
      unlockedBadges: [
        { badgeId: "first_exchange", earnedAt: "2026-12-06", note: "Completed Java exchange with Noah Bennett" },
        { badgeId: "knowledge_sharer", earnedAt: "2026-12-06", note: "Shared 2 skills and completed a teaching session" },
        { badgeId: "consistent_learner", earnedAt: "2026-12-12", note: "Reached a 5-day weekly learning streak" }
      ],
      blockedUserIds: [],
      reports: []
    };
  }

  function loadState() {
    var raw = safeGetItem(STORAGE_KEY);
    if (!raw) {
      var initial = buildInitialState();
      // Start on landing page logged out? Or keep currentUserId ready so user can either explore landing or click Demo Login.
      // Let's default currentUserId to null on fresh load so Landing -> Login/Register works naturally, OR let user click "Try Demo Account" in 1 click.
      initial.currentUserId = null;
      saveState(initial);
      return initial;
    }
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users)) {
        throw new Error("Invalid state");
      }
      return parsed;
    } catch (e) {
      var fresh = buildInitialState();
      fresh.currentUserId = null;
      saveState(fresh);
      return fresh;
    }
  }

  function saveState(state) {
    safeSetItem(STORAGE_KEY, JSON.stringify(state));
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  function formatNowTime() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + ":" + (m < 10 ? "0" + m : m) + " " + ampm;
  }

  function calculateProfileCompletion(user) {
    if (!user) return 0;
    var score = 0;
    if (user.fullName && user.fullName.trim().length >= 2) score += 20;
    if (user.email && user.email.indexOf("@") > 0) score += 10;
    if (user.location && user.location.trim().length >= 2) score += 15;
    if (user.bio && user.bio.trim().length >= 15) score += 20;
    if (user.teachSkills && user.teachSkills.length > 0) score += 20;
    if (user.learnSkills && user.learnSkills.length > 0) score += 15;
    return Math.min(100, score);
  }

  function getInitials(name) {
    if (!name) return "SS";
    var parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function validateAttachmentFile(file) {
    if (!file) return { valid: false, error: "No file selected." };
    var allowedExt = ["pdf", "doc", "docx", "txt", "md", "mp4", "webm", "mov"];
    var nameParts = file.name.split(".");
    var ext = nameParts.length > 1 ? nameParts.pop().toLowerCase() : "";
    if (allowedExt.indexOf(ext) === -1) {
      return {
        valid: false,
        error: "Unsupported file format (." + (ext || "unknown") + "). Allowed: PDF, DOC, DOCX, TXT, MD, MP4, WEBM, MOV."
      };
    }
    var maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return {
        valid: false,
        error: "File exceeds the 10 MB safety limit."
      };
    }
    var kind = "document";
    if (ext === "pdf") kind = "pdf";
    else if (ext === "mp4" || ext === "webm" || ext === "mov") kind = "video";
    var sizeLabel = file.size < 1024 * 1024
      ? Math.max(1, Math.round(file.size / 1024)) + " KB"
      : (file.size / (1024 * 1024)).toFixed(1) + " MB";
    return {
      valid: true,
      kind: kind,
      name: file.name,
      size: sizeLabel
    };
  }

  window.SkillSwap.storage = {
    loadState: loadState,
    saveState: saveState,
    buildInitialState: buildInitialState,
    uid: uid,
    formatNowTime: formatNowTime,
    calculateProfileCompletion: calculateProfileCompletion,
    getInitials: getInitials,
    validateAttachmentFile: validateAttachmentFile
  };
})();
