# Social AI Hub

Social AI Hub is a multi-tenant AI-powered social media management SaaS platform. Explore company info, interactive modules, pricing plans, a custom cost calculator, and sandbox checkout on the public portal. Switch into the workspace to analyze images, generate platform captions with Gemini, schedule posts, manage approvals, and track analytics.

## Features

### Public SaaS Front-End (`PublicPortal`)
- **Company Overview**: Mission, key platform stats, compliance highlights, and leadership team.
- **Interactive Module Showcase**: Preview tabs for the AI Copywriter Studio, Editorial Calendar, Connected Graph APIs, and Approvals Board.
- **Subscription Pricing Matrix**: Starter, Business, Agency, and Enterprise plans with monthly/yearly billing toggle.
- **Interactive Enterprise Cost Calculator**: Configure seat licenses, monthly AI credit quotas, and 24/7 priority SLA options dynamically.
- **Sandbox Checkout Flow**: Complete simulated SaaS plan purchases with organization details, coupon support (`STUDIO30`, `WELCOME50`), and instant receipt generation synced to `/api/business`.

### Multi-Tenant Workspace Dashboard
- **AI Studio**: Analyze uploaded images and generate tailored captions, hashtags, emojis, SEO keywords, CTAs, alt text, and posting suggestions via server-side Gemini API.
- **Editorial Calendar & Approvals**: Plan, edit, review, approve/reject, schedule, and publish social posts.
- **Brand Kit**: Manage brand logo, colors, tone of voice, description, industry, and competitors.
- **Media Library**: Organize uploaded visual assets used across campaigns.
- **Connected Accounts**: Manage social channel connections (Facebook, Instagram, Threads, LinkedIn, Pinterest, TikTok, Twitter, YouTube).
- **Analytics**: View reach, engagement rates, follower growth, and per-platform performance.
- **Team & Role Switcher**: Switch between `SUPER_ADMIN`, `COMPANY_OWNER`, and `TEAM_MEMBER` personas (`CREATOR`, `DESIGNER`, `MANAGER`, `ANALYST`, `APPROVER`).
- **Billing & Super Admin Dashboards**: Track plan limits, AI credit quotas, businesses, custom pricing overrides, system health, and audit logs.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, Motion
- **Backend**: Node.js, Express 4, `tsx` (dev), `esbuild` (production bundle)
- **AI**: `@google/genai` (server-side Gemini API calls)
- **Persistence**: Local JSON file store (`db_store.json` via `src/dbService.ts`), alongside a `prisma/schema.prisma` schema reference

## Getting Started

### Prerequisites
- Node.js 18+
- A Gemini API key

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in the required values:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

### 3. Run in Development
```bash
npm run dev
```
The Express server mounts Vite middleware and serves the app on port `3000`.

### 4. Type-Check, Build, and Run in Production
```bash
npm run lint
npm run build
npm start
```

## Project Structure

```text
├── prisma/
│   └── schema.prisma         # Relational database schema reference
├── src/
│   ├── components/
│   │   ├── PublicPortal.tsx  # Public company landing page, pricing & checkout
│   │   ├── Sidebar.tsx       # Workspace navigation & persona switcher
│   │   ├── AIStudio.tsx      # Image analysis & caption generation
│   │   ├── CalendarView.tsx  # Post scheduling & calendar view
│   │   ├── MediaLibrary.tsx  # Campaign media asset manager
│   │   ├── BrandKitDash.tsx  # Brand identity & tone settings
│   │   ├── ConnectedAccounts.tsx # Social channel management
│   │   ├── AnalyticsDash.tsx # Engagement & platform metrics
│   │   ├── TeamDash.tsx      # Team permissions & workflow approvals
│   │   ├── BillingDash.tsx   # Plan, credits & billing management
│   │   └── SuperAdminDash.tsx # Multi-tenant admin & custom pricing tools
│   ├── App.tsx               # App shell switching between public & workspace modes
│   ├── dbService.ts          # JSON-backed persistence service (db_store.json)
│   ├── types.ts              # Shared TypeScript interfaces and role types
│   ├── index.css             # Tailwind CSS entry
│   └── main.tsx              # React entry point
├── server.ts                 # Express API & Gemini proxy server
├── metadata.json             # App name, description, and capability metadata
├── .env.example              # Required environment variable template
└── package.json              # Scripts and dependencies
```

## API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/auth/session` | Retrieve current user and business workspace |
| `POST` | `/api/auth/switch-role` | Switch active persona role/permission |
| `GET` / `POST` | `/api/business` | Get or update business plan, credits, and pricing |
| `GET` / `POST` | `/api/brand-kit` | Get or save brand kit configuration |
| `GET` / `POST` / `DELETE` | `/api/accounts` / `/api/accounts/:id` | Manage connected social accounts |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/posts` / `/api/posts/:id` | CRUD operations for social posts |
| `POST` | `/api/posts/:id/publish` | Publish a scheduled or drafted post |
| `POST` | `/api/gemini/analyze` | Analyze media and generate social captions via Gemini |
| `GET` | `/api/analytics` | Fetch engagement and platform analytics |
| `GET` | `/api/admin/businesses` | List all tenant businesses (admin) |
| `POST` | `/api/admin/businesses/:id/sell` | Apply custom plan/pricing overrides (admin) |
| `GET` | `/api/system/health` | Retrieve system health snapshot |
| `GET` | `/api/system/audit-logs` | Retrieve workspace audit logs |
| `GET` / `POST` | `/api/system/notifications` / `.../read` | Fetch and mark notifications as read |

## Notes

- Payment checkout, social publishing, and account connections operate in sandbox/simulated mode out of the box.
- Application data is initialized with sample workspace records and stored locally in `db_store.json`.
- Never commit `.env` or secret API keys to version control.
