export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";
export type LearningMethod = "Text" | "Voice Message" | "Documents" | "Recorded Videos";
export type RequestStatus = "Pending" | "Accepted" | "Rejected" | "Cancelled" | "Completed";
export type SessionStatus = "Upcoming" | "Completed" | "Cancelled";
export type ProfileVisibility = "public" | "matches" | "private";

export type PageId =
  | "landing"
  | "login"
  | "register"
  | "dashboard"
  | "explore"
  | "matches"
  | "profile"
  | "my-skills"
  | "requests"
  | "messages"
  | "sessions"
  | "achievements"
  | "settings"
  | "help-safety";

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
  description: string;
  methods: LearningMethod[];
}

export interface PrivacySettings {
  profileVisibility: ProfileVisibility;
  showLocation: boolean;
  allowNonMatchMessages: boolean;
}

export interface NotificationSettings {
  requests: boolean;
  sessions: boolean;
  messages: boolean;
  achievements: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  password: string;
  location: string;
  bio: string;
  avatarColor: string;
  rating: number;
  completedSwaps: number;
  learningPoints: number;
  streakDays: number;
  weeklyHours: number[];
  privacy: PrivacySettings;
  notifications: NotificationSettings;
  teachSkills: SkillItem[];
  learnSkills: SkillItem[];
}

export interface ExchangeRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  offeredSkill: string;
  requestedSkill: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export interface ChatAttachment {
  name: string;
  size?: string;
  duration?: string;
  kind: "voice" | "document" | "pdf" | "video";
}

export interface ChatMessage {
  id: string;
  senderId: string;
  type: "text" | "voice" | "document" | "pdf" | "video";
  text: string;
  attachment?: ChatAttachment | null;
  timestamp: string;
  status: "Sent" | "Read";
}

export interface Conversation {
  id: string;
  partnerId: string;
  skillContext: string;
  unread: number;
  messages: ChatMessage[];
}

export interface LearningSession {
  id: string;
  partnerId: string;
  skill: string;
  role: "Teaching" | "Learning";
  date: string;
  time: string;
  duration: string;
  method: LearningMethod;
  notes: string;
  status: SessionStatus;
  rating: number | null;
  feedback: string;
}

export interface UnlockedBadge {
  badgeId: string;
  earnedAt: string;
  note: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetPage: PageId;
}

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
}

export interface SafetyReport {
  id: string;
  targetUserId: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface SkillSwapAppState {
  currentUserId: string | null;
  users: UserProfile[];
  requests: ExchangeRequest[];
  conversations: Conversation[];
  sessions: LearningSession[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  unlockedBadges: UnlockedBadge[];
  blockedUserIds: string[];
  reports: SafetyReport[];
}

export interface MatchResult {
  user: UserProfile;
  isMutual: boolean;
  hasAnyMatch: boolean;
  theyTeachMe: Array<{ candidateSkill: SkillItem; mySkill: SkillItem }>;
  iTeachThem: Array<{ mySkill: SkillItem; candidateSkill: SkillItem }>;
  sharedMethods: LearningMethod[];
  matchPercent: number;
}
