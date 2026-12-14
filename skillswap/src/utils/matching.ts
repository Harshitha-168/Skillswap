import type { LearningMethod, MatchResult, SkillItem, UserProfile } from "../types";

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

export function skillsMatch(skillA: SkillItem, skillB: SkillItem): boolean {
  const a = normalize(skillA.name);
  const b = normalize(skillB.name);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const wordsA = a.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const wordsB = b.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return wordsA.some((w) => wordsB.includes(w));
}

function getSharedMethods(skillsA: SkillItem[], skillsB: SkillItem[]): LearningMethod[] {
  const methodsA = new Set<LearningMethod>();
  skillsA.forEach((s) => s.methods.forEach((m) => methodsA.add(m)));
  const shared: LearningMethod[] = [];
  skillsB.forEach((s) => {
    s.methods.forEach((m) => {
      if (methodsA.has(m) && !shared.includes(m)) shared.push(m);
    });
  });
  return shared;
}

export function computeMatches(
  currentUser: UserProfile | null,
  allUsers: UserProfile[],
  blockedUserIds: string[]
): MatchResult[] {
  if (!currentUser) return [];

  const results: MatchResult[] = [];
  for (const candidate of allUsers) {
    if (candidate.id === currentUser.id) continue;
    if (blockedUserIds.includes(candidate.id)) continue;
    if (candidate.privacy.profileVisibility === "private") continue;

    const theyTeachMe: MatchResult["theyTeachMe"] = [];
    for (const ct of candidate.teachSkills) {
      for (const ul of currentUser.learnSkills) {
        if (skillsMatch(ct, ul)) theyTeachMe.push({ candidateSkill: ct, mySkill: ul });
      }
    }

    const iTeachThem: MatchResult["iTeachThem"] = [];
    for (const ut of currentUser.teachSkills) {
      for (const cl of candidate.learnSkills) {
        if (skillsMatch(ut, cl)) iTeachThem.push({ mySkill: ut, candidateSkill: cl });
      }
    }

    const isMutual = theyTeachMe.length > 0 && iTeachThem.length > 0;
    const hasAnyMatch = theyTeachMe.length > 0 || iTeachThem.length > 0;

    let score = 38;
    if (theyTeachMe.length > 0) score += 26 + Math.min(8, (theyTeachMe.length - 1) * 4);
    if (iTeachThem.length > 0) score += 26 + Math.min(8, (iTeachThem.length - 1) * 4);
    if (isMutual) score += 6;

    const sharedMethods = getSharedMethods(
      [...currentUser.teachSkills, ...currentUser.learnSkills],
      [...candidate.teachSkills, ...candidate.learnSkills]
    );
    if (sharedMethods.length > 0) score += Math.min(4, sharedMethods.length * 2);

    if (
      currentUser.location &&
      candidate.location &&
      normalize(currentUser.location).split(",")[0] === normalize(candidate.location).split(",")[0]
    ) {
      score += 3;
    }

    if (!hasAnyMatch) {
      const catOverlap = candidate.teachSkills.some((ct) =>
        currentUser.learnSkills.some((ul) => ct.category === ul.category)
      );
      if (catOverlap) score += 16;
    }

    score = Math.min(99, Math.max(42, score));
    if (isMutual && score < 94) score = Math.min(99, score + 4);

    results.push({
      user: candidate,
      isMutual,
      hasAnyMatch,
      theyTeachMe,
      iTeachThem,
      sharedMethods,
      matchPercent: score
    });
  }

  return results.sort((a, b) => {
    if (a.isMutual !== b.isMutual) return a.isMutual ? -1 : 1;
    return b.matchPercent - a.matchPercent;
  });
}
