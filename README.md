# Service Marketplace Platform

A local services marketplace connecting customers with verified service providers through location-based search, secure booking, and escrow payment protection.

## Features

- User authentication (phone/password)
- Provider profiles with service offerings
- Location-based search with ranking
- Booking management system
- Simulated escrow payments
- Review and rating system
- Basic admin dashboard

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **Auth**: NextAuth.js
- **State Management**: Zustand, React Query
- **Forms**: React Hook Form + Zod

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database and create the schema (see `database/schema.sql`)

3. Copy `.env.example` to `.env` and fill in your database URL and secrets

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Setup

Run the SQL schema from `database/schema.sql` in your PostgreSQL database.

## Project Structure

```
app/
├── layout.tsx
├── page.tsx
├── api/          # API routes
├── search/       # Search pages
├── provider/     # Provider pages
├── booking/      # Booking pages
├── dashboard/    # User dashboards
└── admin/        # Admin panel

lib/
├── db.ts         # Database connection
├── auth.ts       # Auth utilities
└── validation.ts # Zod schemas

components/
├── ui/           # Base UI components
├── providers/    # Provider components
├── bookings/     # Booking components
└── shared/       # Shared components
```

