# AB-HUB Architecture Overview v1.0

## Technology Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: NestJS 10 + TypeScript + PostgreSQL with PostGIS
- **Database**: PostgreSQL 15 + PostGIS 3.3 (spatial queries for geo-matching)
- **Cache & Background**: Redis 7 + BullMQ job queue
- **Containerization**: Docker + Docker Compose
- **API Auth**: JWT (Access + Refresh) + Rate limiting (20 req/min per IP)
- **External Services**: 
  - Paystack / Flutterwave (NGN payments)
  - Termii / Africa's Talking (SMS/WhatsApp fallback)
  - Resend / NodeMailer (Email notifications)

## Directory Layout (Monorepo)

```
ab-hub/
├── apps/
│   ├── web/          # Next.js frontend
│   └── api/          # NestJS backend
├── docker-compose.yml
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── ai-assistance.md
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── docker-build.yml
└── .env              # Never committed (local only)
```

## Data Flow (High Level)

1. **Donor Listing**: Food donor creates a `donation_listing` via Next.js UI → POST `/api/donations` → NestJS validates org membership → Persists to PostgreSQL + generates QR code hash → Broadcasts Redis event.
2. **Recipient Request**: Recipient submits a `food_request` → POST `/api/requests` → Geo-matching engine (PostGIS) runs against active listings → Returns ranked `donation_matches` → Matches broadcast to dispatch queue.
3. **Dispatch Assignment**: Logistics driver accepts match via PWA → 6-digit OTP generated → Delivery state machine transitions (PENDING_PICKUP → PICKED_UP → IN_TRANSIT → DELIVERED).
4. **Proof-of-Delivery**: Driver captures photo + OTP entry → PoD uploaded to S3 → Delivery status updated → Notification sent to Donor & Recipient → Impact metrics incremented (KG saved, meals provided).
5. **Analytics**: Nightly BullMQ job aggregates daily/weekly metrics → CSV/PDF export generation → Admin dashboard update.

## Security & Trust Model

| Layer | Mechanism | Notes |
| :--- | :--- | :--- |
| **Auth** | JWT Access Token (15min) + Refresh Token (30d) | Cookies HttpOnly; refresh via `/api/auth/refresh`. |
| **Org Isolation** | `organizations.id` FK on all tenant tables | Row-level security via PostgreSQL policies or app-layer guards. |
| **CAC/NIN** | Document upload → Moderator review queue → `verification_status` transition | `UNVERIFIED` → `PENDING` → `VERIFIED` → `REJECTED`. |
| **SMS OTP** | Termii API for delivery verification | 6-digit OTP sent to driver phone; verified before status transition. |
| **Rate Limiting** | per-IP (20 req/min) + per-user (5 auth attempts/min) | Prevents brute-force and abuse. |
| **Input Sanitization** | Zod schemas on all API routes | Prevents injection and malformed payloads. |

## Observability

- **Health Checks**: `/healthz` endpoint returning `{ status: "ok" }`.
- **Metrics**: Prometheus-compatible endpoint (`/metrics`) for BullMQ queue depth, API latency.
- **Error Tracking**: Sentry DSN configured; unhandled exceptions sent to dashboard.
- **Audit Log**: Every CRUD action on `donation_listings`, `food_requests`, `delivers` → `audit_logs` table with `user_id`, `action`, `entity_id`, `payload`, `ip_address`.

## Deployment Pipeline (GitHub Actions)

1. **`ci.yml`**: Lint (ESLint) → Type-check → Unit tests → Build Docker images.
2. **`docker-build.yml`**: Push images to GHCR (GitHub Container Registry).
3. **Manual approval** required to deploy to Render / AWS Elastic Beanstalk.

## Environment Configuration (`.env` Template)

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/abhub_db?schema=public

# Auth
JWT_SECRET=replace-with-32-byte-secret
JWT_REFRESH_SECRET=replace-with-64-byte-secret

# External
PAYSTACK_SECRET_KEY=sk_test_xxxx
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST-xxxx
TERMII_API_KEY=TL_xxxx

# Storage (for PoD photos)
S3_BUCKET_NAME=ab-hub-pod-uploads
AWS_ACCESS_KEY_ID=xxxx
AWS_SECRET_ACCESS_KEY=xxxx

# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```
