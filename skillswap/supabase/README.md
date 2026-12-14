# SkillSwap Supabase Integration Guide

The frontend is designed to run **100% offline** using `localStorage` via `src/services/storageService.ts` (and standalone in `offline-preview/index.html`).

When you are ready to connect a live Supabase backend:

1. Create a Supabase project at supabase.com.
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor to create all 9 tables and Row Level Security (RLS) policies.
3. Create a `.env.local` file in the project root with **public** client variables only (never put `service_role` keys in frontend code):
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
4. Implement the Supabase methods inside `src/services/apiService.ts` while keeping the `SkillSwapApi` interface unchanged so both React Web and future React Native + Expo apps can share the same domain types and matching utilities.
