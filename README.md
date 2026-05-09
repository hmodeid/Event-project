# Eventful — Saudi Arabia Event Services Marketplace

A mobile-first marketplace connecting customers planning private events with verified service vendors in Saudi Arabia.

## Architecture

```
Event-project/
├── backend/          # NestJS API server
├── mobile/           # React Native / Expo app
├── admin-dashboard/  # React admin panel
├── packages/shared/  # Shared types & constants
└── docker-compose.yml
```

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo |
| Admin UI | React + Vite + TailwindCSS |
| Backend | NestJS (Node.js) |
| Database | PostgreSQL + Prisma ORM |
| Cache / Realtime state | Redis |
| WebSockets | Socket.IO via NestJS Gateway |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| Payments | Moyasar API (SAMA-compliant) |
| SMS / OTP | Unifonic |
| AI Agents | Anthropic Claude API (claude-sonnet-4-6) |
| Auth | JWT + OTP |
| Hosting | AWS (ECS + RDS + ElastiCache) |

## Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- pnpm 8+

```bash
# Install dependencies
pnpm install

# Start infrastructure (PostgreSQL + Redis)
docker-compose up -d postgres redis

# Run backend
cd backend && pnpm start:dev

# Run mobile (requires Expo Go or simulator)
cd mobile && pnpm start

# Run admin dashboard
cd admin-dashboard && pnpm dev
```

## Environment Variables

Copy `.env.example` to `.env` in each app folder and fill in secrets.

## Key Features

- **Date-first booking flow** — customers pick a date, see only available vendors
- **2-hour confirmation engine** — vendors must respond or auto-decline fires
- **Split payment** — one customer transaction, automatic vendor payouts via Moyasar
- **AI agents** — replacement suggestions, conflict detection, post-event summaries
- **Full Arabic RTL** — bilingual Arabic/English throughout
- **SAMA compliance** — payment flows meet Saudi Central Bank requirements
- **PDPL compliance** — Saudi Personal Data Protection Law compliant

## User Roles

- **Customer** — OTP-verified mobile number
- **Vendor** — CR (commercial registration) verified business
- **Admin** — platform operations dashboard
