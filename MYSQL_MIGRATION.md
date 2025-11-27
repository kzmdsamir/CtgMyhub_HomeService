# MySQL Migration Complete

The application has been successfully migrated from PostgreSQL to MySQL.

## Changes Made

### 1. Database Connection (`lib/db.ts`)
- Replaced `pg` (PostgreSQL) with `mysql2` (MySQL)
- Updated connection string parser to handle MySQL format
- Created compatible query interface

### 2. Database Schema (`database/schema.sql`)
- Converted PostgreSQL syntax to MySQL:
  - `SERIAL` → `AUTO_INCREMENT`
  - `NUMERIC` → `DECIMAL`
  - PostgreSQL `CHECK` constraints → MySQL `ENUM` or application-level validation
  - PostgreSQL triggers → MySQL triggers
  - Removed PostgreSQL-specific extensions (cube, earthdistance)
  - Added MySQL spatial column support (POINT type)

### 3. Geospatial Queries
- Replaced PostgreSQL `earthdistance` with MySQL Haversine formula
- Updated `app/api/providers/route.ts` to use MySQL distance calculation

### 4. SQL Syntax Updates
All API routes updated:
- `$1, $2, ...` → `?` (parameter placeholders)
- `RETURNING *` → Separate `SELECT` query after `INSERT`
- Updated all queries in:
  - `app/api/auth/register/route.ts`
  - `app/api/bookings/route.ts`
  - `app/api/bookings/[id]/route.ts`
  - `app/api/bookings/[id]/status/route.ts`
  - `app/api/providers/route.ts`
  - `app/api/providers/[id]/route.ts`
  - `app/api/payments/initiate/route.ts`
  - `app/api/payments/confirm/route.ts`
  - `app/api/reviews/route.ts`
  - `lib/auth.ts`

### 5. Package Dependencies
- Removed: `pg`, `@types/pg`
- Added: `mysql2`, `@types/mysql2`

## Connection String Format

Your connection string: `mysql+mysqlconnector://root:mysql1234@mysql:3306/`

The parser will:
1. Extract user: `root`
2. Extract password: `mysql1234`
3. Extract host: `mysql`
4. Extract port: `3306`
5. Use default database: `service_marketplace` (or you can add it to the URL)

## Next Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create the database:**
   ```sql
   CREATE DATABASE IF NOT EXISTS service_marketplace;
   ```

3. **Run the schema:**
   ```bash
   mysql -u root -p service_marketplace < database/schema.sql
   ```
   Or if using the connection string format, add the database name:
   ```
   DATABASE_URL=mysql+mysqlconnector://root:mysql1234@mysql:3306/service_marketplace
   ```

4. **Update `.env` file:**
   ```
   DATABASE_URL=mysql+mysqlconnector://root:mysql1234@mysql:3306/service_marketplace
   ```

## Notes

- MySQL doesn't support `RETURNING` clause, so all inserts now use a separate SELECT query
- Error codes changed: PostgreSQL `23505` → MySQL `ER_DUP_ENTRY` or `1062`
- Geospatial queries now use Haversine formula instead of PostgreSQL extensions
- All triggers and functions converted to MySQL syntax

## Testing

After migration, test:
1. User registration and login
2. Provider search with location
3. Booking creation
4. Payment flow
5. Review submission

All functionality should work identically to the PostgreSQL version.

