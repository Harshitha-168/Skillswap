# SkillSwap — Learn One. Teach One.

A peer-to-peer skill exchange platform where people trade real-world knowledge **without spending money**. Teach a skill you already know, get paired through Smart Mutual Matching, and learn asynchronously via Text, Voice Messages, Documents/PDFs, or Recorded Videos.

---

## 1. Instant Offline Preview (No Internet, No Node.js, No Localhost Required)

You can run the full 14-page interactive demo right now on Windows, macOS, or Linux:

1. Open the `offline-preview` folder.
2. **Double-click `offline-preview/index.html`** to open it in your browser (Edge, Chrome, Firefox, or Safari).
3. Works 100% offline with Wi-Fi turned off:
   - Zero CDN links, zero external fonts, zero external images, zero backend calls.
   - All data persists locally in your browser's `localStorage`.

### Demo Credentials
- **Email:** `alex@skillswap.demo`
- **Password:** `SkillSwap123!`
- Or click **"Try Instant Demo"** on the Landing Page / **"One-Click Demo Login"** on the Login Page.

> **Security Note:** Offline demo authentication uses browser `localStorage` for demonstration purposes only and is not secure production authentication.

---

## 2. All 14 Included Pages

1. **Landing Page** — Hero, local SVG illustration, How It Works, clickable Popular Skills, Featured Members, Testimonials, Footer.
2. **Login Page** — Form validation, password visibility toggle, one-click demo login.
3. **Register Page** — Full name, email, password/confirm password, location, short bio, validation, localStorage persistence.
4. **User Dashboard** — Welcome banner, Profile Completion progress, stats cards, SVG/CSS weekly activity & skill balance charts, suggested mutual matches, upcoming sessions, badges, and recent activity.
5. **Explore Skills** — Live search plus Category, Skill Level, and Learning Method filters.
6. **Find Skill Matches** — Smart matching engine comparing offered/wanted skills (e.g., Alex teaches **Java** & wants **UI/UX Design** ↔ Maya teaches **UI/UX Design** & wants **Java** = **Mutual Match**).
7. **User Profile** — View/edit your profile or inspect any peer's profile with Request, Message, Report, and Block actions.
8. **My Skills** — Add, edit, and delete skills you Teach or Want to Learn with levels (`Beginner`, `Intermediate`, `Advanced`) and preferred learning methods.
9. **Exchange Requests** — Send, Accept, Reject, Cancel, and Mark Completed with persistent status tabs.
10. **Messages** — Searchable conversation list, simulated offline chat with timestamps & read status, emoji picker, simulated voice message UI, and validated PDF/Document/Recorded Video attachments (`.pdf`, `.doc`, `.docx`, `.txt`, `.md`, `.mp4`, `.webm`, `.mov` up to 10 MB).
11. **Learning Sessions** — Create sessions (partner, skill, date, time, duration, learning method), track Upcoming/Completed/Cancelled tabs, cancel with confirmation, and submit 5-star ratings + feedback.
12. **Achievements** — Learning points, level progress bar, 7-day learning streak, unlockable badges (*First Exchange*, *Knowledge Sharer*, *Consistent Learner*, etc.), and achievement history.
13. **Settings** — Profile visibility (`Public`, `Matches Only`, `Private`), notification preferences, Blocked Users management, JSON export, and Reset Demo Data.
14. **Help and Safety** — Community guidelines, FAQ accordion, Report User form, Block User action, and safe file upload policy.

---

## 3. Project Structure

```text
skillswap/
├── offline-preview/           # Standalone double-click HTML/CSS/JS demo (no build step)
│   ├── index.html
│   ├── assets/                # Local SVG logo & hero illustration
│   ├── css/styles.css         # Custom responsive design system
│   ├── data/sampleData.js     # Offline sample community & exchanges
│   └── js/                    # Icons, storage, smart matching, components, 14 pages
├── src/                       # Modular React + TypeScript + Tailwind application
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── services/              # Offline storage + Supabase-ready API boundary
│   ├── styles/
│   ├── types/
│   └── utils/
├── public/assets/icons/       # Local SVG assets for Vite/React build
├── supabase/                  # PostgreSQL schema & Row Level Security (RLS) policies
│   ├── migrations/001_initial_schema.sql
│   └── README.md
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 4. Running the React + TypeScript Version (Optional, Future Setup)

When Node.js (v18+) and npm are installed on your machine:

```bash
npm install
npm run dev
```

For production backend integration later, review `supabase/migrations/001_initial_schema.sql` and `supabase/README.md`. Never place Supabase secret (`service_role`) keys in frontend code.
