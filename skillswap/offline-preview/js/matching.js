(function () {
  window.SkillSwap = window.SkillSwap || {};

  function normalize(str) {
    return (str || "").toLowerCase().trim();
  }

  function skillsMatch(skillA, skillB) {
    var a = normalize(skillA.name);
    var b = normalize(skillB.name);
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.indexOf(b) !== -1 || b.indexOf(a) !== -1) return true;
    var catA = normalize(skillA.category);
    var catB = normalize(skillB.category);
    // Token overlap
    var wordsA = a.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    var wordsB = b.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    for (var i = 0; i < wordsA.length; i++) {
      if (wordsB.indexOf(wordsA[i]) !== -1) return true;
    }
    return false;
  }

  function getSharedMethods(skillsA, skillsB) {
    var setA = {};
    (skillsA || []).forEach(function (s) {
      (s.methods || []).forEach(function (m) { setA[m] = true; });
    });
    var shared = [];
    (skillsB || []).forEach(function (s) {
      (s.methods || []).forEach(function (m) {
        if (setA[m] && shared.indexOf(m) === -1) shared.push(m);
      });
    });
    return shared;
  }

  function computeMatches(currentUser, allUsers, blockedUserIds) {
    if (!currentUser) return [];
    var blocked = blockedUserIds || [];
    var results = [];

    allUsers.forEach(function (candidate) {
      if (candidate.id === currentUser.id) return;
      if (blocked.indexOf(candidate.id) !== -1) return;
      if (candidate.privacy && candidate.privacy.profileVisibility === "private") return;

      // They teach what I want to learn
      var theyTeachMe = [];
      (candidate.teachSkills || []).forEach(function (ct) {
        (currentUser.learnSkills || []).forEach(function (ul) {
          if (skillsMatch(ct, ul)) {
            theyTeachMe.push({ candidateSkill: ct, mySkill: ul });
          }
        });
      });

      // I teach what they want to learn
      var iTeachThem = [];
      (currentUser.teachSkills || []).forEach(function (ut) {
        (candidate.learnSkills || []).forEach(function (cl) {
          if (skillsMatch(ut, cl)) {
            iTeachThem.push({ mySkill: ut, candidateSkill: cl });
          }
        });
      });

      var isMutual = theyTeachMe.length > 0 && iTeachThem.length > 0;
      var hasAnyMatch = theyTeachMe.length > 0 || iTeachThem.length > 0;

      // Score calculation (0 - 99/100)
      var score = 38;
      if (theyTeachMe.length > 0) score += 26 + Math.min(8, (theyTeachMe.length - 1) * 4);
      if (iTeachThem.length > 0) score += 26 + Math.min(8, (iTeachThem.length - 1) * 4);
      if (isMutual) score += 6;

      var sharedMethods = getSharedMethods(
        (currentUser.teachSkills || []).concat(currentUser.learnSkills || []),
        (candidate.teachSkills || []).concat(candidate.learnSkills || [])
      );
      if (sharedMethods.length > 0) score += Math.min(4, sharedMethods.length * 2);

      if (
        currentUser.location &&
        candidate.location &&
        normalize(currentUser.location).split(",")[0] === normalize(candidate.location).split(",")[0]
      ) {
        score += 3;
      }

      // Category similarity bonus if no direct name match
      if (!hasAnyMatch) {
        var catHits = 0;
        (candidate.teachSkills || []).forEach(function (ct) {
          (currentUser.learnSkills || []).forEach(function (ul) {
            if (ct.category === ul.category) catHits++;
          });
        });
        if (catHits > 0) score += 16;
      }

      score = Math.min(99, Math.max(42, score));
      if (isMutual && theyTeachMe.length > 0 && iTeachThem.length > 0 && score < 94) {
        score = Math.min(99, score + 4);
      }

      results.push({
        user: candidate,
        isMutual: isMutual,
        hasAnyMatch: hasAnyMatch,
        theyTeachMe: theyTeachMe,
        iTeachThem: iTeachThem,
        sharedMethods: sharedMethods,
        matchPercent: score
      });
    });

    results.sort(function (a, b) {
      if (a.isMutual !== b.isMutual) return a.isMutual ? -1 : 1;
      return b.matchPercent - a.matchPercent;
    });

    return results;
  }

  window.SkillSwap.matching = {
    computeMatches: computeMatches,
    skillsMatch: skillsMatch
  };
})();
