# EduVerse — Educational Platform

## Overview

EduVerse is a full-featured educational platform for students aged 11–16. It covers multiple subjects with lessons, tests, quests, challenges, streaks, leaderboards, friends and note-taking.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Animations**: Framer Motion, canvas-confetti
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── eduverse/           # React + Vite frontend (served at /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
```

## Features

1. **13 Subjects**: Mathematics, Algebra, Calculus, Trigonometry, English, Physics, Chemistry, Biology, Social Studies, Physical Education, History, Geography, Computer Science
2. **Lessons & DIY**: Detailed content with key points, XP rewards, difficulty levels
3. **Tests & Quizzes**: Multiple choice, true/false with instant feedback and scoring
4. **Streaks**: Daily check-in system with fire streak counter and calendar
5. **Leaderboard**: XP-based global ranking with top podium display
6. **Friends**: Friend requests, accept/reject, friend list with XP/level display
7. **Challenges**: Solo and multiplayer challenges with XP rewards and deadlines
8. **Quests**: Daily, weekly, and special quests with progress tracking
9. **Notes**: Rich text note-taking with PDF export (browser print) and Word export
10. **Gamification**: XP system, levels (1–100), celebration animations

## Database Schema

- `users` — user profiles, XP, levels, streaks
- `subjects` — 13 academic subjects with icons and colors
- `lessons` — lesson content, difficulty, XP rewards
- `user_lessons` — user completion progress
- `friend_requests` — friend social graph
- `challenges` — user-created challenges
- `challenge_participants` — join records
- `quests` — quest definitions
- `user_quests` — user quest progress
- `notes` — user notes with subject/lesson tagging

## API Routes

All routes prefixed with `/api`:

- `GET/POST /users/login` — demo login/register
- `GET /users/me` — current user profile
- `GET /users/leaderboard` — global ranking
- `GET /subjects` — all subjects
- `GET /subjects/:id/lessons` — lessons by subject
- `GET /lessons/:id` — lesson detail with content
- `GET/POST /progress` — completion tracking
- `GET/POST /streaks` — streak and check-in
- `GET/POST /challenges` — challenges management
- `GET/POST /friends` — friend system
- `GET /quests` — quest list
- `GET/POST /notes` — note CRUD
- `GET/POST /tests/:lessonId` — quiz system

## Auth

Simple session-based: login with username → store userId in localStorage → send `X-User-Id` header on all requests. Default userId=1 if not logged in.

## Root Scripts

- `pnpm run build` — builds all packages
- `pnpm run typecheck` — full TypeScript check
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client
- `pnpm --filter @workspace/db run push` — push DB schema changes
