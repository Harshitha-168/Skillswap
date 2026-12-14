(function () {
  window.SkillSwap = window.SkillSwap || {};

  var SKILL_CATEGORIES = [
    "Programming",
    "Design",
    "Languages",
    "Data & AI",
    "Business",
    "Music",
    "Writing",
    "Photography"
  ];

  var LEARNING_METHODS = [
    "Text",
    "Voice Message",
    "Documents",
    "Recorded Videos"
  ];

  var SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];

  var DEFAULT_USERS = [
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
      privacy: {
        profileVisibility: "public",
        showLocation: true,
        allowNonMatchMessages: true
      },
      notifications: {
        requests: true,
        sessions: true,
        messages: true,
        achievements: true
      },
      teachSkills: [
        {
          id: "sk_alex_t1",
          name: "Java",
          category: "Programming",
          level: "Advanced",
          description: "Core Java, OOP patterns, Spring Boot REST APIs, and clean unit testing with practical code walkthroughs.",
          methods: ["Documents", "Recorded Videos", "Text"]
        },
        {
          id: "sk_alex_t2",
          name: "Git & GitHub Workflows",
          category: "Programming",
          level: "Intermediate",
          description: "Branching strategies, pull request reviews, rebasing safely, and team collaboration basics.",
          methods: ["Text", "Documents"]
        }
      ],
      learnSkills: [
        {
          id: "sk_alex_l1",
          name: "UI/UX Design",
          category: "Design",
          level: "Beginner",
          description: "Want to learn visual hierarchy, spacing systems, component libraries, and Figma wireframing.",
          methods: ["Recorded Videos", "Documents", "Text"]
        },
        {
          id: "sk_alex_l2",
          name: "Spanish Conversation",
          category: "Languages",
          level: "Beginner",
          description: "Everyday conversational phrases, pronunciation feedback, and travel dialogues.",
          methods: ["Voice Message", "Text"]
        }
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
      teachSkills: [
        {
          id: "sk_maya_t1",
          name: "UI/UX Design",
          category: "Design",
          level: "Advanced",
          description: "Design systems, typography, responsive grids, user flows, and interactive Figma prototypes.",
          methods: ["Recorded Videos", "Documents", "Text"]
        },
        {
          id: "sk_maya_t2",
          name: "Figma Prototyping",
          category: "Design",
          level: "Intermediate",
          description: "Auto-layout mastery, reusable variants, and clickable SaaS mockups.",
          methods: ["Documents", "Recorded Videos"]
        }
      ],
      learnSkills: [
        {
          id: "sk_maya_l1",
          name: "Java",
          category: "Programming",
          level: "Beginner",
          description: "Object-oriented programming fundamentals, collections, and building my first Java API.",
          methods: ["Documents", "Text", "Recorded Videos"]
        }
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
      teachSkills: [
        {
          id: "sk_carlos_t1",
          name: "Spanish Conversation",
          category: "Languages",
          level: "Advanced",
          description: "Natural speaking confidence, idioms, accent tips, and structured audio practice prompts.",
          methods: ["Voice Message", "Text", "Documents"]
        },
        {
          id: "sk_carlos_t2",
          name: "Technical Writing",
          category: "Writing",
          level: "Intermediate",
          description: "Clear READMEs, API guides, and structured onboarding docs.",
          methods: ["Documents", "Text"]
        }
      ],
      learnSkills: [
        {
          id: "sk_carlos_l1",
          name: "Git & GitHub Workflows",
          category: "Programming",
          level: "Beginner",
          description: "Docs-as-code workflows, pull requests, and Markdown collaboration.",
          methods: ["Text", "Documents"]
        },
        {
          id: "sk_carlos_l2",
          name: "Python Automation",
          category: "Data & AI",
          level: "Beginner",
          description: "Automating CSV cleanup and content tasks.",
          methods: ["Recorded Videos", "Documents"]
        }
      ]
    },
    {
      id: "user_priya",
      fullName: "Priya Nair",
      email: "priya@skillswap.demo",
      password: "demo",
      location: "Toronto, Canada",
      bio: "Data analyst turning messy spreadsheets into clear visual stories. Looking to level up my presentation and guitar skills.",
      avatarColor: "#8B5CF6",
      rating: 4.9,
      completedSwaps: 6,
      learningPoints: 680,
      streakDays: 7,
      teachSkills: [
        {
          id: "sk_priya_t1",
          name: "Python Automation",
          category: "Data & AI",
          level: "Advanced",
          description: "Python scripting, Pandas data cleaning, and automated reporting workflows.",
          methods: ["Recorded Videos", "Documents", "Text"]
        },
        {
          id: "sk_priya_t2",
          name: "SQL & Data Modeling",
          category: "Data & AI",
          level: "Intermediate",
          description: "Joins, window functions, and schema design for analytics.",
          methods: ["Documents", "Text"]
        }
      ],
      learnSkills: [
        {
          id: "sk_priya_l1",
          name: "Acoustic Guitar",
          category: "Music",
          level: "Beginner",
          description: "Chord transitions, strumming rhythms, and fingerpicking basics.",
          methods: ["Recorded Videos", "Voice Message"]
        },
        {
          id: "sk_priya_l2",
          name: "UI/UX Design",
          category: "Design",
          level: "Intermediate",
          description: "Dashboard layout polish and color contrast principles.",
          methods: ["Documents", "Recorded Videos"]
        }
      ]
    },
    {
      id: "user_noah",
      fullName: "Noah Bennett",
      email: "noah@skillswap.demo",
      password: "demo",
      location: "Austin, TX",
      bio: "Session musician & audio producer teaching acoustic guitar and music theory. Eager to learn Java or React to build indie music tools.",
      avatarColor: "#EC4899",
      rating: 4.8,
      completedSwaps: 4,
      learningPoints: 495,
      streakDays: 3,
      teachSkills: [
        {
          id: "sk_noah_t1",
          name: "Acoustic Guitar",
          category: "Music",
          level: "Advanced",
          description: "Beginner chords, barre techniques, rhythm strumming, and song breakdowns via short recorded clips.",
          methods: ["Recorded Videos", "Voice Message"]
        },
        {
          id: "sk_noah_t2",
          name: "Audio Mixing Basics",
          category: "Music",
          level: "Intermediate",
          description: "EQ, compression, and crisp voice recording for tutorials.",
          methods: ["Recorded Videos", "Documents"]
        }
      ],
      learnSkills: [
        {
          id: "sk_noah_l1",
          name: "Java",
          category: "Programming",
          level: "Beginner",
          description: "Programming basics, variables, classes, and simple desktop utilities.",
          methods: ["Text", "Documents"]
        },
        {
          id: "sk_noah_l2",
          name: "Product Photography",
          category: "Photography",
          level: "Beginner",
          description: "Lighting instruments cleanly at home.",
          methods: ["Documents", "Recorded Videos"]
        }
      ]
    },
    {
      id: "user_sofia",
      fullName: "Sofia Rossi",
      email: "sofia@skillswap.demo",
      password: "demo",
      location: "Chicago, IL",
      bio: "Growth strategist & copywriter helping solo builders explain their products clearly. Excited to learn SQL and TypeScript.",
      avatarColor: "#14B8A6",
      rating: 4.75,
      completedSwaps: 4,
      learningPoints: 450,
      streakDays: 4,
      teachSkills: [
        {
          id: "sk_sofia_t1",
          name: "Product Positioning & Copywriting",
          category: "Business",
          level: "Advanced",
          description: "Landing page messaging, value propositions, and user-focused storytelling.",
          methods: ["Documents", "Text"]
        },
        {
          id: "sk_sofia_t2",
          name: "Digital Marketing Strategy",
          category: "Business",
          level: "Intermediate",
          description: "Organic content loops, audience research, and launch checklists.",
          methods: ["Documents", "Voice Message"]
        }
      ],
      learnSkills: [
        {
          id: "sk_sofia_l1",
          name: "SQL & Data Modeling",
          category: "Data & AI",
          level: "Beginner",
          description: "Querying cohort retention and funnel metrics independently.",
          methods: ["Documents", "Text"]
        },
        {
          id: "sk_sofia_l2",
          name: "React & TypeScript",
          category: "Programming",
          level: "Beginner",
          description: "Building interactive landing pages and components.",
          methods: ["Recorded Videos", "Text"]
        }
      ]
    },
    {
      id: "user_liam",
      fullName: "Liam O'Connor",
      email: "liam@skillswap.demo",
      password: "demo",
      location: "Dublin, Ireland",
      bio: "Commercial & street photographer obsessed with natural lighting and composition. Learning Python for photo cataloging.",
      avatarColor: "#F59E0B",
      rating: 4.9,
      completedSwaps: 5,
      learningPoints: 540,
      streakDays: 5,
      teachSkills: [
        {
          id: "sk_liam_t1",
          name: "Product Photography",
          category: "Photography",
          level: "Advanced",
          description: "Natural window lighting, framing, smartphone & DSLR tips, and clean color grading.",
          methods: ["Documents", "Recorded Videos"]
        }
      ],
      learnSkills: [
        {
          id: "sk_liam_l1",
          name: "Python Automation",
          category: "Data & AI",
          level: "Beginner",
          description: "Batch renaming images and reading EXIF metadata.",
          methods: ["Text", "Documents"]
        },
        {
          id: "sk_liam_l2",
          name: "Product Positioning & Copywriting",
          category: "Business",
          level: "Beginner",
          description: "Writing compelling portfolio case studies.",
          methods: ["Text", "Documents"]
        }
      ]
    },
    {
      id: "user_hana",
      fullName: "Hana Takahashi",
      email: "hana@skillswap.demo",
      password: "demo",
      location: "Seattle, WA",
      bio: "Frontend engineer specializing in React, TypeScript, and accessible UI engineering. Looking to practice French or Spanish!",
      avatarColor: "#6366F1",
      rating: 4.92,
      completedSwaps: 6,
      learningPoints: 720,
      streakDays: 6,
      teachSkills: [
        {
          id: "sk_hana_t1",
          name: "React & TypeScript",
          category: "Programming",
          level: "Advanced",
          description: "Component architecture, custom hooks, strict TypeScript patterns, and state management.",
          methods: ["Text", "Documents", "Recorded Videos"]
        }
      ],
      learnSkills: [
        {
          id: "sk_hana_l1",
          name: "Spanish Conversation",
          category: "Languages",
          level: "Beginner",
          description: "Basic greetings, travel vocabulary, and listening practice.",
          methods: ["Voice Message", "Text"]
        },
        {
          id: "sk_hana_l2",
          name: "Technical Writing",
          category: "Writing",
          level: "Intermediate",
          description: "Writing engineering design docs with clarity.",
          methods: ["Documents", "Text"]
        }
      ]
    }
  ];

  var DEFAULT_REQUESTS = [
    {
      id: "req_1",
      fromUserId: "user_maya",
      toUserId: "user_alex",
      offeredSkill: "UI/UX Design",
      requestedSkill: "Java",
      message: "Hi Alex! I saw we are a 100% mutual match. I'd love to trade Figma & UI/UX design critiques for Java OOP fundamentals.",
      status: "Pending",
      createdAt: "2026-12-13T15:20:00Z"
    },
    {
      id: "req_2",
      fromUserId: "user_alex",
      toUserId: "user_carlos",
      offeredSkill: "Git & GitHub Workflows",
      requestedSkill: "Spanish Conversation",
      message: "Hola Carlos! Happy to walk you through Git branching and PR workflows in exchange for 20-minute Spanish voice practice.",
      status: "Accepted",
      createdAt: "2026-12-10T10:15:00Z"
    },
    {
      id: "req_3",
      fromUserId: "user_noah",
      toUserId: "user_alex",
      offeredSkill: "Acoustic Guitar",
      requestedSkill: "Java",
      message: "Hey Alex, we're both in Austin! Would you like to swap beginner acoustic guitar lessons for Java basics?",
      status: "Completed",
      createdAt: "2026-12-01T18:00:00Z"
    }
  ];

  var DEFAULT_CONVERSATIONS = [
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
          text: "Here is a starter PDF with 15 everyday Spanish phrases and audio prompts for our first week.",
          attachment: {
            name: "Spanish_Week1_Phrases.pdf",
            size: "420 KB",
            kind: "pdf"
          },
          timestamp: "10:24 AM",
          status: "Read"
        },
        {
          id: "m_3",
          senderId: "user_carlos",
          type: "voice",
          text: "Voice pronunciation guide (0:18)",
          attachment: {
            name: "Pronunciation_Warmup.voice",
            duration: "0:18",
            kind: "voice"
          },
          timestamp: "10:26 AM",
          status: "Sent"
        }
      ]
    },
    {
      id: "conv_maya",
      partnerId: "user_maya",
      skillContext: "UI/UX Design ↔ Java",
      unread: 0,
      messages: [
        {
          id: "m_4",
          senderId: "user_maya",
          type: "text",
          text: "Hey Alex! Sent over an exchange request—excited to trade UI/UX Design systems for Java architecture!",
          timestamp: "Yesterday",
          status: "Read"
        }
      ]
    }
  ];

  var DEFAULT_SESSIONS = [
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
      id: "ses_2",
      partnerId: "user_carlos",
      skill: "Git & GitHub Workflows",
      role: "Teaching",
      date: "2026-12-18",
      time: "17:30",
      duration: "45 mins",
      method: "Documents",
      notes: "Walk through feature branching, merge conflicts, and clean commit messages.",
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

  var BADGE_CATALOG = [
    {
      id: "first_exchange",
      title: "First Exchange",
      description: "Complete your first peer-to-peer skill exchange.",
      points: 100,
      color: "#6C4CF1"
    },
    {
      id: "knowledge_sharer",
      title: "Knowledge Sharer",
      description: "List at least 2 skills you teach and complete a teaching session.",
      points: 150,
      color: "#4385F5"
    },
    {
      id: "consistent_learner",
      title: "Consistent Learner",
      description: "Maintain a 5-day learning streak or complete 2+ sessions.",
      points: 120,
      color: "#16A34A"
    },
    {
      id: "mutual_matchmaker",
      title: "Mutual Matchmaker",
      description: "Send or accept an exchange request with a mutual skill match.",
      points: 80,
      color: "#EC4899"
    },
    {
      id: "helpful_communicator",
      title: "Helpful Communicator",
      description: "Share messages or learning attachments in SkillSwap Chat.",
      points: 60,
      color: "#F59E0B"
    },
    {
      id: "profile_pioneer",
      title: "Profile Pioneer",
      description: "Reach 100% profile completion with bio, location, and skills.",
      points: 90,
      color: "#39216D"
    }
  ];

  var DEFAULT_NOTIFICATIONS = [
    {
      id: "n_1",
      title: "New 100% Mutual Match Request",
      body: "Maya Lin wants to trade UI/UX Design for your Java skill.",
      time: "2h ago",
      read: false,
      targetPage: "requests"
    },
    {
      id: "n_2",
      title: "New Voice Note from Carlos",
      body: "Carlos Mendoza sent a pronunciation guide in Spanish Conversation.",
      time: "5h ago",
      read: false,
      targetPage: "messages"
    },
    {
      id: "n_3",
      title: "Badge Unlocked: First Exchange",
      body: "You earned +100 Learning Points for completing your swap with Noah.",
      time: "3d ago",
      read: true,
      targetPage: "achievements"
    }
  ];

  var DEFAULT_ACTIVITIES = [
    { id: "act_1", text: "Received a mutual exchange request from Maya Lin (UI/UX Design ↔ Java)", time: "2 hours ago" },
    { id: "act_2", text: "Scheduled Spanish Conversation voice session with Carlos Mendoza", time: "Yesterday" },
    { id: "act_3", text: "Earned 'Knowledge Sharer' badge (+150 pts)", time: "3 days ago" },
    { id: "act_4", text: "Completed Java teaching session with Noah Bennett (5★)", time: "6 days ago" }
  ];

  var TESTIMONIALS = [
    {
      name: "Maya Lin",
      role: "Product Designer • San Francisco",
      quote: "I traded Figma design critiques for Java OOP lessons without spending a single dollar. Learning asynchronously with recorded videos fit right into my evenings."
    },
    {
      name: "Carlos Mendoza",
      role: "Language Coach • Madrid",
      quote: "SkillSwap helped me master Git workflows from a real backend engineer while I coached him in conversational Spanish via voice notes."
    },
    {
      name: "Priya Nair",
      role: "Data Analyst • Toronto",
      quote: "The mutual match score immediately paired me with someone who wanted Python automation and could teach acoustic guitar. It feels genuinely human."
    }
  ];

  var FAQS = [
    {
      q: "Is SkillSwap really 100% free with no money involved?",
      a: "Yes! SkillSwap operates on pure peer-to-peer knowledge reciprocity. Every member brings skills they can teach and learns skills they want in return—no fees, subscriptions, or paid tutoring."
    },
    {
      q: "Do I have to get on live phone or video calls?",
      a: "Never. SkillSwap supports asynchronous learning methods: Text explanations, Voice Messages, PDF/Document guides, and Recorded Video walkthroughs—so you learn comfortably at your own pace."
    },
    {
      q: "How does Smart Skill Matching calculate match percentages?",
      a: "Our local matching engine compares what you teach against what another member wants to learn (and vice versa). When both directions align, it flags a Mutual Match and factors in skill level compatibility, shared learning formats, and location."
    },
    {
      q: "How does this Offline Demo work without internet?",
      a: "This standalone preview stores sample community profiles, your skills, exchange requests, messages, and sessions directly in your browser's localStorage. Messages and attachments are simulated locally—nothing is sent to external servers."
    },
    {
      q: "How do I stay safe while exchanging skills?",
      a: "Keep conversations inside SkillSwap, never share financial details or passwords, check file type/size warnings before opening attachments, and use the Block or Report tools anytime someone violates community guidelines."
    }
  ];

  window.SkillSwap.sampleData = {
    SKILL_CATEGORIES: SKILL_CATEGORIES,
    LEARNING_METHODS: LEARNING_METHODS,
    SKILL_LEVELS: SKILL_LEVELS,
    DEFAULT_USERS: DEFAULT_USERS,
    DEFAULT_REQUESTS: DEFAULT_REQUESTS,
    DEFAULT_CONVERSATIONS: DEFAULT_CONVERSATIONS,
    DEFAULT_SESSIONS: DEFAULT_SESSIONS,
    BADGE_CATALOG: BADGE_CATALOG,
    DEFAULT_NOTIFICATIONS: DEFAULT_NOTIFICATIONS,
    DEFAULT_ACTIVITIES: DEFAULT_ACTIVITIES,
    TESTIMONIALS: TESTIMONIALS,
    FAQS: FAQS
  };
})();
