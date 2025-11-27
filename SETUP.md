# Service Marketplace - Setup Guide

## Prerequisites

- Node.js 18+ installed
- MySQL database (local or cloud)
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE IF NOT EXISTS service_marketplace;
```

2. Run the schema SQL file to create all tables:

```bash
mysql -u root -p service_marketplace < database/schema.sql
```

Or using MySQL command line:
```bash
mysql -u root -p < database/schema.sql
```

The schema includes:
- Users table with authentication
- Providers table with location data
- Services catalog
- Bookings and transactions
- Reviews system
- All necessary indexes and triggers

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL`: MySQL connection string (format: `mysql+mysqlconnector://user:password@host:port/database`)
  Example: `mysql+mysqlconnector://root:mysql1234@mysql:3306/service_marketplace`
- `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for development)
- `NEXTAUTH_SECRET`: A random secret string (generate with `openssl rand -base64 32`)

Optional (for payment integration):
- `BKASH_API_KEY` and `BKASH_API_SECRET`
- `NAGAD_API_KEY` and `NAGAD_API_SECRET`

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Initial Setup

### Create Admin User

You'll need to manually create an admin user in the database:

```sql
INSERT INTO users (name, phone, password_hash, role)
VALUES (
  'Admin User',
  '+8801234567890',
  '$2a$10$...', -- Use bcrypt hash of your password
  'admin'
);
```

Or use the registration endpoint and manually update the role in the database.

### Create Test Data (Optional)

```sql
-- Create a test consumer
INSERT INTO users (name, phone, password_hash, role)
VALUES ('Test Consumer', '+8801111111111', '$2a$10$...', 'consumer');

-- Create a test provider
INSERT INTO users (name, phone, password_hash, role)
VALUES ('Test Provider', '+8802222222222', '$2a$10$...', 'provider');

-- Get the provider user ID and create provider profile
INSERT INTO providers (user_id, description, lat, lng, address, is_verified)
VALUES (
  (SELECT id FROM users WHERE phone = '+8802222222222'),
  'Professional plumber with 10 years experience',
  23.8103,
  90.4125,
  'Dhaka, Bangladesh',
  true
);

-- Add a service for the provider
INSERT INTO provider_services (provider_id, service_id, price_per_hour, min_hours)
VALUES (
  (SELECT id FROM providers WHERE user_id = (SELECT id FROM users WHERE phone = '+8802222222222')),
  1, -- Plumbing service ID
  800.00,
  1
);
```

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── booking/           # Booking pages
│   ├── dashboard/         # User dashboards
│   ├── provider/          # Provider profile pages
│   ├── search/            # Search pages
│   └── admin/             # Admin panel
├── components/            # React components
│   ├── bookings/         # Booking-related components
│   ├── providers/        # Provider components
│   ├── reviews/          # Review components
│   ├── shared/           # Shared components
│   └── ui/               # UI components
├── lib/                   # Utility libraries
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database connection
│   ├── nextauth.ts       # NextAuth configuration
│   ├── types.ts          # TypeScript types
│   └── validation.ts     # Zod schemas
├── database/             # Database files
│   └── schema.sql        # Database schema
└── public/               # Static assets
```

## Key Features

### Authentication
- Phone/password based authentication
- NextAuth.js with JWT strategy
- Role-based access (consumer, provider, admin)

### Provider Search
- Location-based search using PostgreSQL earthdistance
- Ranking by rating and distance
- Service filtering

### Booking System
- Create bookings with date, hours, and tasks
- Status workflow: requested → accepted → in_progress → completed
- Cancellation with refund rules

### Payment Escrow
- Simulated payment integration (bKash/Nagad)
- Escrow holding until service completion
- Automatic release on completion
- Refund handling for cancellations

### Reviews
- Rating system (1-5 stars)
- Optional comments
- Automatic provider rating updates

## Development Notes

### Geospatial Queries

The app uses MySQL's Haversine formula for location-based searches. The distance calculation is done using the Haversine formula in SQL queries. No special extensions are required.

### Payment Integration

Currently, payment integration is simulated. To integrate real payment providers:

1. Update `app/api/payments/initiate/route.ts` with actual API calls
2. Implement webhook handlers for payment callbacks
3. Update `app/api/payments/confirm/route.ts` with verification logic

### Admin Features

Admin dashboard is basic. To extend:

1. Add provider verification queue
2. Implement dispute resolution workflow
3. Add transaction monitoring
4. Create analytics dashboard

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` is correct (format: `mysql+mysqlconnector://user:password@host:port/database`)
- Check MySQL is running
- Ensure database exists
- Verify user has proper permissions
- Make sure the database name is included in the connection string or defaults to `service_marketplace`

### Authentication Issues

- Check `NEXTAUTH_SECRET` is set
- Verify `NEXTAUTH_URL` matches your app URL
- Clear browser cookies if session issues occur

### Geospatial Search Not Working

- Verify provider locations (lat/lng) are set in the database
- Check indexes are created properly
- Ensure the Haversine formula in the query is working correctly

## Production Deployment

1. Set up production database (MySQL on cloud provider or self-hosted)
2. Update environment variables
3. Build the application: `npm run build`
4. Deploy to Vercel, Railway, or your preferred platform
5. Set up SSL certificates
6. Configure payment provider webhooks
7. Set up monitoring and logging

## Support

For issues or questions, refer to the main README.md or create an issue in the repository.

