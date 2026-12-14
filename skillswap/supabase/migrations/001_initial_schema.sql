-- SkillSwap: Initial PostgreSQL + Supabase Schema with Row Level Security (RLS)
-- Tables: profiles, skills, exchange_requests, conversations, messages,
--         learning_sessions, achievements, reports, blocked_users

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  location text not null default '',
  bio text not null default '',
  avatar_color text not null default '#6C4CF1',
  learning_points integer not null default 0,
  streak_days integer not null default 0,
  rating numeric(3,2) not null default 5.00,
  completed_swaps integer not null default 0,
  profile_visibility text not null default 'public' check (profile_visibility in ('public', 'matches', 'private')),
  show_location boolean not null default true,
  allow_non_match_messages boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Skills
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  direction text not null check (direction in ('teach', 'learn')),
  name text not null,
  category text not null,
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  description text not null default '',
  preferred_methods text[] not null default array['Text'],
  created_at timestamptz not null default now()
);

-- 3. Exchange Requests
create table if not exists public.exchange_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.profiles(id) on delete cascade,
  to_user_id uuid not null references public.profiles(id) on delete cascade,
  offered_skill text not null,
  requested_skill text not null,
  message text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  participant_one uuid not null references public.profiles(id) on delete cascade,
  participant_two uuid not null references public.profiles(id) on delete cascade,
  skill_context text not null default '',
  created_at timestamptz not null default now(),
  constraint conversations_distinct_users check (participant_one <> participant_two)
);

-- 5. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  message_type text not null default 'text' check (message_type in ('text', 'voice', 'document', 'pdf', 'video')),
  body text not null default '',
  attachment_name text,
  attachment_path text,
  attachment_size text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Learning Sessions
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  partner_id uuid not null references public.profiles(id) on delete cascade,
  skill_name text not null,
  role text not null check (role in ('Teaching', 'Learning')),
  session_date date not null,
  session_time time not null,
  duration text not null default '45 mins',
  learning_method text not null check (learning_method in ('Text', 'Voice Message', 'Documents', 'Recorded Videos')),
  notes text not null default '',
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Completed', 'Cancelled')),
  rating integer check (rating between 1 and 5),
  feedback text,
  created_at timestamptz not null default now()
);

-- 7. Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null,
  note text not null default '',
  earned_at timestamptz not null default now(),
  unique (user_id, badge_id)
);

-- 8. Reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text not null,
  status text not null default 'Open' check (status in ('Open', 'Reviewed', 'Resolved')),
  created_at timestamptz not null default now()
);

-- 9. Blocked Users
create table if not exists public.blocked_users (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id)
);

-- Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.exchange_requests enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.learning_sessions enable row level security;
alter table public.achievements enable row level security;
alter table public.reports enable row level security;
alter table public.blocked_users enable row level security;

-- Profiles RLS
create policy "Public profiles viewable unless private or blocked"
  on public.profiles for select
  using (
    (profile_visibility <> 'private' or auth.uid() = id)
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = profiles.id and b.blocked_id = auth.uid())
         or (b.blocker_id = auth.uid() and b.blocked_id = profiles.id)
    )
  );

create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Skills RLS
create policy "Skills readable for visible profiles"
  on public.skills for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = skills.user_id and (p.profile_visibility <> 'private' or p.id = auth.uid())
    )
  );

create policy "Users manage own skills"
  on public.skills for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Exchange Requests RLS
create policy "Users read own exchange requests"
  on public.exchange_requests for select
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

create policy "Users create outgoing exchange requests"
  on public.exchange_requests for insert
  with check (auth.uid() = from_user_id);

create policy "Participants update exchange requests"
  on public.exchange_requests for update
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

-- Conversations RLS
create policy "Participants view conversations"
  on public.conversations for select
  using (auth.uid() = participant_one or auth.uid() = participant_two);

create policy "Participants create conversations"
  on public.conversations for insert
  with check (auth.uid() = participant_one or auth.uid() = participant_two);

-- Messages RLS
create policy "Participants view conversation messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (c.participant_one = auth.uid() or c.participant_two = auth.uid())
    )
  );

create policy "Participants send messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (c.participant_one = auth.uid() or c.participant_two = auth.uid())
    )
  );

-- Learning Sessions RLS
create policy "Participants manage learning sessions"
  on public.learning_sessions for all
  using (auth.uid() = creator_id or auth.uid() = partner_id)
  with check (auth.uid() = creator_id or auth.uid() = partner_id);

-- Achievements RLS
create policy "Users read achievements and earn own"
  on public.achievements for select
  using (true);

create policy "Users insert own achievements"
  on public.achievements for insert
  with check (auth.uid() = user_id);

-- Reports RLS (strictly private to reporter)
create policy "Reporters view own reports"
  on public.reports for select
  using (auth.uid() = reporter_id);

create policy "Users submit safety reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

-- Blocked Users RLS
create policy "Users manage own block list"
  on public.blocked_users for all
  using (auth.uid() = blocker_id)
  with check (auth.uid() = blocker_id);
