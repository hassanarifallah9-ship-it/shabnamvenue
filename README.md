# Shabnam Venue — Event Booking & Management System

Production-oriented event venue booking and management platform for Shabnam Venue (UK).

## Interfaces

- **Customer portal** — venue site and enquiry flow (no account required)
- **Admin dashboard** — secure staff management of enquiries, bookings, quotations, invoices, and offline payments

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React + TypeScript + Vite, Tailwind CSS, React Router, React Hook Form, Zod, TanStack Table, FullCalendar, Recharts, Lucide |
| Backend | Node.js + Express + TypeScript |
| Database | MySQL (MariaDB via XAMPP) + Prisma |
| Auth | JWT access + refresh tokens in HTTP-only cookies, Argon2 password hashing |
| Validation | Zod |
| Testing | Vitest + Supertest |

## Monorepo layout

```
├── client/          # React admin + customer UI
├── server/          # Express API + Prisma
├── .env.example
├── .gitignore
└── README.md
```

## Critical business rules

- Enquiries do **not** auto-confirm bookings
- **No** Stripe / PayPal / online checkout
- Payments are offline: BACS, cash, or card at venue — verified by admin only
- Booking confirmation requires verified deposit **and** accepted agreement
- Provisional holds have configurable expiry
- Admin notes are never exposed to customers
- Confirmed quotation/booking prices are frozen
- Alcohol is strictly prohibited (stated in booking terms)

## Prerequisites

- Node.js 20+
- XAMPP MySQL/MariaDB running on port 3306
- npm 10+

## Setup

### 1. Database

Create the database in phpMyAdmin or MySQL CLI:

```sql
CREATE DATABASE shabnam_venue CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Server

```bash
cd server
cp .env.example .env
# Edit .env — set DATABASE_URL and strong JWT secrets
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

API: `http://localhost:4000`

### 3. Client

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173`

Default local owner (from seed — change immediately):

- Email: `owner@shabnamvenue.local`
- Password: `ChangeMe_Owner1!` (or `SEED_OWNER_PASSWORD`)

## Useful commands

```bash
# Client
cd client && npm run build

# Server
cd server && npm run typecheck
cd server && npx prisma validate
cd server && npm test
```

## Environment variables

See `server/.env.example` and root `.env.example`. Required server values:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET` (≥ 32 chars)
- `JWT_REFRESH_SECRET` (≥ 32 chars)
- `CLIENT_URL`
- `PORT`

## Auth endpoints

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/logout` | Logout / revoke refresh |
| POST | `/api/auth/refresh` | Rotate tokens |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/forgot-password` | Request reset token |
| POST | `/api/auth/reset-password` | Complete reset |

## Roles

- **Owner** — full access
- **Manager** — operations (excludes staff/settings manage)
- **Staff** — day-to-day view / limited manage

## Licence

Private — Shabnam Venue.
