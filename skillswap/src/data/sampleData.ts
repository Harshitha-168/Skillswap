import type {
  ActivityItem,
  Conversation,
  ExchangeRequest,
  LearningMethod,
  LearningSession,
  NotificationItem,
  SkillLevel,
  UserProfile
} from "../types";

export const SKILL_CATEGORIES = [
  "Programming",
  "Design",
  "Languages",
  "Data & AI",
  "Business",
  "Music",
  "Writing",
  "Photography"
];

export const LEARNING_METHODS: LearningMethod[] = [
  "Text",
  "Voice Message",
  "Documents",
  "Recorded Videos"
];

export const SKILL_LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

export const BADGE_CATALOG = [
  { id: "first_exchange", title: "First Exchange", description: "Complete your first peer-to-peer skill exchange.", points: 100, color: "#6C4CF1" },
  { id: "knowledge_sharer", title: "Knowledge Sharer", description: "List at least 2 skills you teach and complete a teaching session.", points: 150, color: "#4385F5" },
  { id: "consistent_learner", title: "Consistent Learner", description: "Maintain a 5-day learning streak or complete 2+ sessions.", points: 120, color: "#16A34A" },
  { id: "mutual_matchmaker", title: "Mutual Matchmaker", description: "Connect on a mutual skill match exchange.", points: 80, color: "#EC4899" },
  { id: "helpful_communicator", title: "Helpful Communicator", description: "Share messages or learning attachments in SkillSwap Chat.", points: 60, color: "#F59E0B" },
  { id: "profile_pioneer", title: "Profile Pioneer", description: "Reach 100% profile completion.", points: 90, color: "#39216D" }
];

export const DEFAULT_USERS: UserProfile[] = [
  {
    id: "user_alex",
    fullName: "Alex Rivera",
    email: "alex@skillswap.demo",
    password: "SkillSwap123!",
    location: "Austin, TX",
    bio: "Backend Java engineer who loves clean architecture and mentoring. Looking to sharpen visual UI/UX design skills and practice conversational Spanish.",
    avatarColor: "#6C4CF1",
    rating: 4.9,
    completedSwaps: 3,
    learningPoints: 420,
    streakDays: 5,
    weeklyHours: [1.5, 2.0, 1.0, 2.5, 1.8, 0.5, 1.2],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_alex_t1", name: "Java", category: "Programming", level: "Advanced", description: "Core Java, OOP patterns, Spring Boot REST APIs, and unit testing.", methods: ["Documents", "Recorded Videos", "Text"] },
      { id: "sk_alex_t2", name: "Git & GitHub Workflows", category: "Programming", level: "Intermediate", description: "Branching strategies, PR reviews, and safe rebasing.", methods: ["Text", "Documents"] }
    ],
    learnSkills: [
      { id: "sk_alex_l1", name: "UI/UX Design", category: "Design", level: "Beginner", description: "Visual hierarchy, spacing systems, and Figma wireframing.", methods: ["Recorded Videos", "Documents", "Text"] },
      { id: "sk_alex_l2", name: "Spanish Conversation", category: "Languages", level: "Beginner", description: "Everyday conversational phrases and pronunciation.", methods: ["Voice Message", "Text"] }
    ]
  },
  {
    id: "user_maya",
    fullName: "Maya Lin",
    email: "maya@skillswap.demo",
    password: "demo",
    location: "San Francisco, CA",
    bio: "Senior product designer crafting accessible SaaS interfaces. Switching into backend engineering and excited to learn Java from scratch!",
    avatarColor: "#4385F5",
    rating: 4.95,
    completedSwaps: 7,
    learningPoints: 790,
    streakDays: 6,
    weeklyHours: [1, 2, 1.5, 2, 2, 1, 1],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_maya_t1", name: "UI/UX Design", category: "Design", level: "Advanced", description: "Design systems, typography, responsive grids, and interactive Figma prototypes.", methods: ["Recorded Videos", "Documents", "Text"] },
      { id: "sk_maya_t2", name: "Figma Prototyping", category: "Design", level: "Intermediate", description: "Auto-layout mastery and clickable SaaS mockups.", methods: ["Documents", "Recorded Videos"] }
    ],
    learnSkills: [
      { id: "sk_maya_l1", name: "Java", category: "Programming", level: "Beginner", description: "OOP fundamentals, collections, and building my first Java API.", methods: ["Documents", "Text", "Recorded Videos"] }
    ]
  },
  {
    id: "user_carlos",
    fullName: "Carlos Mendoza",
    email: "carlos@skillswap.demo",
    password: "demo",
    location: "Madrid, Spain",
    bio: "Bilingual language coach and technical writer. I teach natural Spanish conversation and help devs improve documentation.",
    avatarColor: "#0EA5E9",
    rating: 4.85,
    completedSwaps: 5,
    learningPoints: 610,
    streakDays: 4,
    weeklyHours: [1, 1, 2, 1, 1, 1, 1],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_carlos_t1", name: "Spanish Conversation", category: "Languages", level: "Advanced", description: "Natural speaking confidence, idioms, and structured audio practice.", methods: ["Voice Message", "Text", "Documents"] },
      { id: "sk_carlos_t2", name: "Technical Writing", category: "Writing", level: "Intermediate", description: "Clear READMEs, API guides, and onboarding docs.", methods: ["Documents", "Text"] }
    ],
    learnSkills: [
      { id: "sk_carlos_l1", name: "Git & GitHub Workflows", category: "Programming", level: "Beginner", description: "Docs-as-code workflows and pull requests.", methods: ["Text", "Documents"] },
      { id: "sk_carlos_l2", name: "Python Automation", category: "Data & AI", level: "Beginner", description: "Automating CSV cleanup and content tasks.", methods: ["Recorded Videos", "Documents"] }
    ]
  },
  {
    id: "user_priya",
    fullName: "Priya Nair",
    email: "priya@skillswap.demo",
    password: "demo",
    location: "Toronto, Canada",
    bio: "Data analyst turning messy spreadsheets into clear visual stories. Looking to level up my guitar skills.",
    avatarColor: "#8B5CF6",
    rating: 4.9,
    completedSwaps: 6,
    learningPoints: 680,
    streakDays: 7,
    weeklyHours: [2, 2, 1, 2, 2, 1, 1],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_priya_t1", name: "Python Automation", category: "Data & AI", level: "Advanced", description: "Python scripting, Pandas data cleaning, and reporting.", methods: ["Recorded Videos", "Documents", "Text"] },
      { id: "sk_priya_t2", name: "SQL & Data Modeling", category: "Data & AI", level: "Intermediate", description: "Joins, window functions, and schema design.", methods: ["Documents", "Text"] }
    ],
    learnSkills: [
      { id: "sk_priya_l1", name: "Acoustic Guitar", category: "Music", level: "Beginner", description: "Chord transitions and fingerpicking basics.", methods: ["Recorded Videos", "Voice Message"] }
    ]
  },
  {
    id: "user_noah",
    fullName: "Noah Bennett",
    email: "noah@skillswap.demo",
    password: "demo",
    location: "Austin, TX",
    bio: "Session musician & audio producer teaching acoustic guitar. Eager to learn Java to build indie music tools.",
    avatarColor: "#EC4899",
    rating: 4.8,
    completedSwaps: 4,
    learningPoints: 495,
    streakDays: 3,
    weeklyHours: [1, 1, 1, 1.5, 1, 0.5, 1],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_noah_t1", name: "Acoustic Guitar", category: "Music", level: "Advanced", description: "Beginner chords, barre techniques, and song breakdowns.", methods: ["Recorded Videos", "Voice Message"] }
    ],
    learnSkills: [
      { id: "sk_noah_l1", name: "Java", category: "Programming", level: "Beginner", description: "Programming basics and simple desktop utilities.", methods: ["Text", "Documents"] }
    ]
  },
  {
    id: "user_hana",
    fullName: "Hana Takahashi",
    email: "hana@skillswap.demo",
    password: "demo",
    location: "Seattle, WA",
    bio: "Frontend engineer specializing in React, TypeScript, and accessible UI engineering. Looking to practice Spanish!",
    avatarColor: "#6366F1",
    rating: 4.92,
    completedSwaps: 6,
    learningPoints: 720,
    streakDays: 6,
    weeklyHours: [1.5, 2, 1.5, 2, 1.5, 1, 1],
    privacy: { profileVisibility: "public", showLocation: true, allowNonMatchMessages: true },
    notifications: { requests: true, sessions: true, messages: true, achievements: true },
    teachSkills: [
      { id: "sk_hana_t1", name: "React & TypeScript", category: "Programming", level: "Advanced", description: "Component architecture, custom hooks, and TypeScript patterns.", methods: ["Text", "Documents", "Recorded Videos"] }
    ],
    learnSkills: [
      { id: "sk_hana_l1", name: "Spanish Conversation", category: "Languages", level: "Beginner", description: "Basic greetings and listening practice.", methods: ["Voice Message", "Text"] }
    ]
  }
];

export const DEFAULT_REQUESTS: ExchangeRequest[] = [
  {
    id: "req_1",
    fromUserId: "user_maya",
    toUserId: "user_alex",
    offeredSkill: "UI/UX Design",
    requestedSkill: "Java",
    message: "Hi Alex! I saw we are a mutual match. I'd love to trade UI/UX design critiques for Java OOP fundamentals.",
    status: "Pending",
    createdAt: "2026-12-13T15:20:00Z"
  },
  {
    id: "req_2",
    fromUserId: "user_alex",
    toUserId: "user_carlos",
    offeredSkill: "Git & GitHub Workflows",
    requestedSkill: "Spanish Conversation",
    message: "Hola Carlos! Happy to walk you through Git workflows in exchange for Spanish voice practice.",
    status: "Accepted",
    createdAt: "2026-12-10T10:15:00Z"
  },
  {
    id: "req_3",
    fromUserId: "user_noah",
    toUserId: "user_alex",
    offeredSkill: "Acoustic Guitar",
    requestedSkill: "Java",
    message: "Hey Alex, we're both in Austin! Would you like to swap acoustic guitar lessons for Java basics?",
    status: "Completed",
    createdAt: "2026-12-01T18:00:00Z"
  }
];

export const DEFAULT_CONVERSATIONS: Conversation[] = [
  {
    id: "conv_carlos",
    partnerId: "user_carlos",
    skillContext: "Spanish Conversation ↔ Git & GitHub",
    unread: 1,
    messages: [
      {
        id: "m_1",
        senderId: "user_alex",
        type: "text",
        text: "¡Hola Carlos! Thanks for accepting the exchange. Ready to start with Git branches whenever you are!",
        timestamp: "10:18 AM",
        status: "Read"
      },
      {
        id: "m_2",
        senderId: "user_carlos",
        type: "document",
        text: "Here is a starter PDF with 15 everyday Spanish phrases.",
        attachment: { name: "Spanish_Week1_Phrases.pdf", size: "420 KB", kind: "pdf" },
        timestamp: "10:24 AM",
        status: "Read"
      }
    ]
  }
];

export const DEFAULT_SESSIONS: LearningSession[] = [
  {
    id: "ses_1",
    partnerId: "user_carlos",
    skill: "Spanish Conversation",
    role: "Learning",
    date: "2026-12-16",
    time: "18:00",
    duration: "30 mins",
    method: "Voice Message",
    notes: "Practice ordering food and asking for directions using async voice notes.",
    status: "Upcoming",
    rating: null,
    feedback: ""
  },
  {
    id: "ses_3",
    partnerId: "user_noah",
    skill: "Java",
    role: "Teaching",
    date: "2026-12-06",
    time: "19:00",
    duration: "45 mins",
    method: "Recorded Videos",
    notes: "Intro to classes, constructors, and simple CLI exercises.",
    status: "Completed",
    rating: 5,
    feedback: "Noah picked up OOP classes super fast! Great exchange."
  }
];

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  { id: "n_1", title: "New Mutual Match Request", body: "Maya Lin wants to trade UI/UX Design for your Java skill.", time: "2h ago", read: false, targetPage: "requests" },
  { id: "n_2", title: "New Document from Carlos", body: "Carlos Mendoza shared Spanish_Week1_Phrases.pdf.", time: "5h ago", read: false, targetPage: "messages" }
];

export const DEFAULT_ACTIVITIES: ActivityItem[] = [
  { id: "act_1", text: "Received mutual exchange request from Maya Lin (UI/UX Design ↔ Java)", time: "2 hours ago" },
  { id: "act_2", text: "Completed Java teaching session with Noah Bennett (5★)", time: "6 days ago" }
];

export const FAQS = [
  { q: "Is SkillSwap really 100% free with no money involved?", a: "Yes! SkillSwap operates on pure peer-to-peer knowledge reciprocity—no fees or subscriptions." },
  { q: "Do I have to get on live phone or video calls?", a: "Never. SkillSwap supports asynchronous Text, Voice Messages, Documents/PDFs, and Recorded Videos." },
  { q: "How does Smart Skill Matching work?", a: "It compares skills you teach against skills peers want to learn (and vice versa), flagging 2-way Mutual Matches." },
  { q: "How do I stay safe while exchanging skills?", a: "Keep chats inside SkillSwap, never send money, validate file attachments, and use Report or Block anytime." }
];
