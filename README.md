# UPSC Wala frontend

An exam preparation landing page and account frontend for the neighboring `upsc_wala` NestJS API. It supports email code and Google sign-in, profile editing, and device session management.

## Setup

Use Node 20 or newer. Start the API with its local PostgreSQL and SMTP services as described in `../upsc_wala/README.md`. Its `ORIGINS` setting must include the exact frontend origin (`http://localhost:5173` by default).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. The API URL is configured with `NEXT_PUBLIC_API_URL`. For production, use a same-site HTTPS frontend and API and set that value to the public API origin plus `/api/v1`. The frontend has no private environment variables.

The public landing page is at `/`. Sign-in is at `/login` and the account workspace is at `/account`. Exam selection, a three-question challenge, news-card navigation, sample study-buddy answers, and a personal focus timer work locally. Dashboard metrics, current-affairs cards, leaderboard entries and roadmap content are visibly marked as examples. Live news, AI answers, collaborative rooms, mock tests, personalised planning and premium checkout need APIs before launch.

## Google sign-in

Create a Google OAuth **Web application** client. Add `http://localhost:5173` as an authorized JavaScript origin, then put the same client ID in the API's `GOOGLE_CLIENT_ID` and this app's `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Restart both servers after changing environment variables. The client ID is public; no client secret belongs in this frontend. The Google button appears only when a client ID is configured.

The app uses Google Identity Services' popup callback to get an ID token and sends it to the API for verification. It does not use a redirect handler or request a nonce. If an email account already exists, the user must explicitly choose to connect it and verify a fresh email code. The API verifies both proofs before linking.

## Design and architecture

- Next.js App Router and strict TypeScript. The account pages use client components because authentication and forms are interactive.
- `src/lib/api.ts` owns API calls and response types. It is the only module that knows endpoint paths.
- `src/features/auth` owns sign-in and memory-only authentication state. Refresh uses the API's HttpOnly cookie, `X-CSRF` header, and browser credentials. Access and Google ID tokens are never stored in browser storage.
- `src/features/account` owns profile and device workflows. `src/features/landing` owns the public page, its sample content and local preview interactions. Shared styles define the color and typography system.
- The API is required for functional sign-in. There is no mock identity provider. Codes can be read from the backend's local Mailpit inbox.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The API's current endpoints do not provide exam content, email changes, or password management. The public page identifies unconnected features as previews.
