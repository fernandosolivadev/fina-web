# Finance Manager

Mobile-first finance manager built with Next.js, TypeScript, Supabase, and Vercel deployment in mind.

## Features

- Supabase email/password authentication.
- User-scoped income and expense transactions.
- Category, date, recurrence, and notes for every transaction.
- Monthly projection cards for expected balance.
- Mobile-first dashboard with fast transaction entry.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env.local
   ```

3. Create the Supabase tables with `supabase/schema.sql`.

4. Start development:

   ```bash
   npm run dev
   ```

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
