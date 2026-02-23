# Supplement Tracker

Mobile-first AI-powered supplement tracker with an iPhone-style UI.

## Tech stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Prisma + SQLite**
- **NextAuth** (credentials)
- **OpenAI API** (optional, for Insights)

## Setup

```bash
npm install
cp .env.example .env
# Edit .env: set NEXTAUTH_SECRET, optionally OPENAI_API_KEY for AI insights
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Auth**: Login / Sign up with email and password
- **Onboarding**: Goals, initial supplements, wake/meal/sleep times (saved to DB)
- **Dashboard**: Greeting, date/time, circular progress, Taken / Remaining / Overdue, streak, supplement cards with Mark Taken, Snooze, Take Now
- **Add supplement**: Name, dosage, schedule time, quantity, frequency
- **Supplements list**: View and delete supplements
- **Insights**: AI suggestions (timing, safety, general) via `/api/ai-plan` (needs `OPENAI_API_KEY`)
- **Settings**: Reset data, sign out
- **Reminders (MVP)**: Overdue state when time passed and not taken; Snooze +30 min; toast notifications

## Env vars

| Variable          | Description                    |
|-------------------|--------------------------------|
| `DATABASE_URL`    | SQLite path, e.g. `file:./dev.db` |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions   |
| `NEXTAUTH_URL`    | App URL, e.g. `http://localhost:3000` |
| `OPENAI_API_KEY`  | Optional; for AI insights      |

## Run

```bash
npm run dev
```

Build:

```bash
npm run build
npm start
```
# hacakaton_shoqan
