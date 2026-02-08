# Walleted ATL

## Overview

Walleted ATL is a landing page and registration platform for a 6-month curated workshop series in Atlanta. The program, presented by "Ready Set Versus & Guala," prepares creators and micro merchants to sell and operate professionally. The site features a marketing landing page (hero, about, curriculum, schedule, partners sections), a multi-step registration form for vendor signup across monthly cohorts (12 seats each), and a success confirmation page. Registrations are stored in PostgreSQL and optionally synced to Google Sheets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework:** React 18 with TypeScript, bundled by Vite
- **Routing:** Wouter (lightweight client-side router) with five pages: Home (`/`), Apply (`/apply`), Success (`/success`), Dashboard (`/dashboard`), Admin (`/admin`)
- **State Management:** TanStack React Query for server state (cohort fetching, registration mutations)
- **Forms:** React Hook Form with Zod resolver for the multi-step vendor signup form (6 steps: Basics, Tech Check, Business, Operations, Market, Vision)
- **UI Components:** shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS
- **Animations:** Framer Motion for page transitions and interactive elements
- **Styling:** Tailwind CSS with custom dark theme (black/dark grey background, yellow/gold primary, red accent, white text). Custom fonts: Architects Daughter (display), DM Sans (body), Space Mono (mono)
- **Path aliases:** `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework:** Express 5 on Node.js with TypeScript (run via tsx)
- **API Design:** RESTful JSON API with routes defined in `shared/routes.ts` using Zod schemas for input validation and response typing
- **API Endpoints:**
  - `GET /api/cohorts` — list all cohorts
  - `GET /api/cohorts/:id` — get single cohort
  - `POST /api/registrations` — create a vendor registration (validates capacity, increments seats)
  - `GET /api/user/me` — get current user info (uid, email, isAdmin) (requires Firebase auth)
  - `GET /api/user/registrations` — get registrations for current user by email (requires Firebase auth)
  - `POST /api/user/registrations` — create registration from logged-in user dashboard (requires Firebase auth)
  - `GET /api/user/submissions` — get all submissions for current user (requires Firebase auth)
  - `POST /api/user/submissions` — create a submission for a curriculum section (requires Firebase auth, validates registration ownership)
  - `GET /api/submissions/:submissionId/comments` — get comments for a submission (requires Firebase auth, owner or admin only)
  - `POST /api/submissions/:submissionId/comments` — add a comment to a submission (requires Firebase auth, owner or admin only)
  - `GET /api/admin/submissions/:cohortId` — get all submissions for a cohort (admin only)
  - `PATCH /api/admin/submissions/:id/status` — update submission status (admin only)
  - `GET /api/curriculum` — get curriculum data (public)
- **Database:** PostgreSQL via `node-postgres` (pg Pool), with Drizzle ORM for queries and schema management
- **Schema:** Defined in `shared/schema.ts` using Drizzle's `pgTable`. Four tables:
  - `cohorts` — id, name, month, year, startDate, endDate, totalSeats, occupiedSeats, isFull
  - `registrations` — id, cohortId (FK), plus ~20 form fields covering business info, iPhone requirement, business structure, operations, wallet/onboarding details, headshotUrl, businessLogoUrl
  - `submissions` — id, sectionId, cohortId, registrationId, firebaseUid, email, submissionType (link/text), content, status (submitted/reviewed/approved/needs_revision), timestamps
  - `submission_comments` — id, submissionId, firebaseUid, authorName, authorEmail, isAdmin, content, timestamp
- **Migrations:** Drizzle Kit with `db:push` command for schema sync
- **Storage Layer:** `DatabaseStorage` class in `server/storage.ts` implements `IStorage` interface (repository pattern for testability)

### Dev/Build Pipeline
- **Development:** Vite dev server proxied through Express with HMR (`server/vite.ts`)
- **Production Build:** Custom build script (`script/build.ts`) — Vite builds the client to `dist/public`, esbuild bundles the server to `dist/index.cjs`
- **Scripts:** `npm run dev` (development), `npm run build` (production build), `npm start` (serve production), `npm run db:push` (sync DB schema)

### Shared Code
- `shared/schema.ts` — Database table definitions and Zod insert schemas (used by both client form validation and server input validation)
- `shared/routes.ts` — API route definitions with paths, methods, input/output Zod schemas (contract between frontend and backend)

## External Dependencies

### Database
- **PostgreSQL** — Primary data store, connected via `DATABASE_URL` environment variable. Uses `node-postgres` (pg) pool and Drizzle ORM.

### Google Sheets Integration
- **Google Sheets API** (`googleapis`) — Optional sync of registration data to a Google Sheet. Configured via `GOOGLE_SHEET_ID` environment variable. Authentication uses Replit's connector system (fetches OAuth tokens from `REPLIT_CONNECTORS_HOSTNAME`). Falls back gracefully if not configured.

### Stripe Integration
- **Stripe** — $25 application fee charged at registration via Stripe Checkout Sessions. Uses `stripe` and `stripe-replit-sync` packages. Stripe credentials managed via Replit connector system.
- **Payment Flow:** Form submission → Registration saved with `pending_payment` status → Stripe checkout session created → User redirected to Stripe → On success, redirected to `/success?session_id=...` → `/api/payment/verify` confirms payment and updates registration to `paid` status, increments cohort seats, and syncs to Google Sheets.
- **Key Files:** `server/stripeClient.ts` (Stripe client), `server/webhookHandlers.ts` (webhook processing), `server/seed-stripe.ts` (product seeding script)

### Object Storage (Image Uploads)
- **Replit Object Storage** — Used for cohortee headshot and business logo uploads. Presigned URL flow: client requests upload URL from `/api/uploads/request-url`, uploads directly to GCS, then saves the object path to the registration via `PATCH /api/user/registrations/:id/images`.
- **Key Files:** `server/replit_integrations/object_storage/` (server-side), `client/src/components/ProfileImageUpload.tsx` (upload UI), `client/src/hooks/use-upload.ts` (upload hook)
- **Serving:** Uploaded images served via `GET /objects/*objectPath` route

### Key NPM Dependencies
- **Frontend:** React, Wouter, TanStack React Query, React Hook Form, Zod, Framer Motion, Radix UI (full suite), shadcn/ui components, Tailwind CSS, Lucide React icons
- **Backend:** Express 5, Drizzle ORM, drizzle-zod, pg (node-postgres), connect-pg-simple (session store), googleapis, stripe, stripe-replit-sync
- **Build:** Vite, esbuild, tsx, TypeScript

### Firebase Authentication
- **Firebase Auth** — Admin login via Google sign-in (Firebase Auth with `signInWithPopup`). Firebase Admin SDK on the backend verifies ID tokens for the `/api/admin/*` endpoints.
- **Admin Access Control:** `ADMIN_EMAILS` env var restricts dashboard access to specific Google accounts.
- **User Accounts:** Regular users can sign up via email/password or Google and access their `/dashboard` to view applications and apply to workshops. Admin users see an "Admin Panel" link in their dashboard.
- **Key Files:** `client/src/lib/firebase.ts` (client auth), `client/src/pages/Admin.tsx` (admin dashboard UI), `client/src/pages/Dashboard.tsx` (user dashboard UI), admin token verification in `server/routes.ts`

### Curriculum & Submissions System
- **Curriculum Data:** Static TypeScript data in `shared/curriculum.ts` — 3 weeks, 6 days, with sections marked for submissions and detailed instructions
- **Admin Curriculum View:** `client/src/components/AdminCurriculum.tsx` — accordion view of weeks/days/sections, submission review, status management, comment threads
- **User Curriculum View:** `client/src/components/UserCurriculum.tsx` — curriculum browser with submission forms (link/text), submission status tracking, progress counters, comment threads with admin
- **Dashboard Tabs:** User dashboard has "My Applications" and "Curriculum" tabs; Admin dashboard has "Submissions", "Curriculum", and "Trash" tabs
- **Authorization:** Comments routes verify submission ownership (user must own the submission or be admin); user submissions derive cohortId from registration to prevent tampering

### Email Confirmation
- **Nodemailer** — Sends registration confirmation emails after successful payment verification. Configured via SMTP environment variables. Falls back gracefully if not configured (logs to console instead).
- **Key Files:** `server/email.ts` (email service), integrated in `/api/payment/verify` route
- **SMTP Config:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `FROM_NAME` environment variables

### Environment Variables Required
- `DATABASE_URL` — PostgreSQL connection string (required)
- `GOOGLE_SHEET_ID` — Target Google Sheets spreadsheet ID (optional)
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_PROJECT_ID` — Firebase project credentials
- `ADMIN_EMAILS` — Comma-separated list of Google emails allowed admin access
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — SMTP credentials for email sending (optional, falls back to console logging)
- `FROM_EMAIL`, `FROM_NAME` — Sender email and name for confirmation emails (optional, defaults to SMTP_USER)
- Stripe credentials — Managed automatically via Replit Stripe connector
- Replit connector env vars for Google Sheets OAuth (automatic in Replit environment)
- Replit connector env vars for Google Sheets OAuth (automatic in Replit environment)