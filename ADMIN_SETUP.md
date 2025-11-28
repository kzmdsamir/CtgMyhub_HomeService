# Admin Dashboard Setup Instructions

## Step 1: Run the Database Migration

Open your database management tool (phpMyAdmin, MySQL Workbench, HeidiSQL, etc.) and:

1. Select the `service_marketplace` database
2. Open the SQL tab/query window
3. Copy and paste the contents of `database/migrations/003_admin_analytics.sql`
4. Execute the SQL

This will:
- Create the `analytics_daily` table
- Create the `admin_activity_log` table
- Insert sample analytics data
- Set your user (phone: 01884382430) as admin

## Step 2: Verify Admin Role

Run this query to verify your role was updated:

```sql
SELECT id, name, phone, role FROM users WHERE phone = '01884382430';
```

You should see `role = 'admin'` in the result.

## Step 3: Login and Access Dashboard

1. Make sure you're logged in to the application with phone number `01884382430`
2. Navigate to: `http://localhost:3000/dashboard/admin`

If you're still being redirected to login:
- Clear your browser cookies/cache
- Log out and log back in
- Check the browser console for any errors

## Troubleshooting

If you still can't access the admin dashboard:

1. **Check if you're logged in:**
   - Open browser DevTools (F12)
   - Go to Application > Cookies
   - Look for `next-auth.session-token`

2. **Verify your session:**
   - The admin layout checks if `session.user.role === 'admin'`
   - Your session needs to be refreshed after updating the role in the database
   - Try logging out and logging back in

3. **Check the database:**
   ```sql
   SELECT * FROM users WHERE phone = '01884382430';
   ```
   Confirm the `role` column shows `'admin'`
