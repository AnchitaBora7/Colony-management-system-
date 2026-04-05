# Colony Membership Management System

MIT Bengaluru | CSS 2212 | DBS Lab

## Tech Stack

- Next.js 14 App Router
- MySQL database
- Custom cookie-based login using Node.js crypto password hashing

## Setup

1. Create the MySQL database and table:

```sql
SOURCE database/schema.sql;
```

Or open `database/schema.sql` in your MySQL client and run it manually.

2. Update `.env.local` with your local MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=colony_membership
AUTH_SECRET=replace-this-with-a-long-random-secret
```

3. Install dependencies:

```bash
npm install
```

4. Start the dev server:

```bash
npm run dev
```

5. Open `http://localhost:3000`

## Create First Admin

Register one user from the Register tab, then promote that account in MySQL:

```sql
UPDATE members
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

After that, log in again and the admin pages will be available.

## Project Structure

```text
app/
  api/auth/*         # login, logout, current user, self-register
  api/members/*      # member list/create/update/delete
  login/page.js
  dashboard/page.js
  admin/page.js
  register/page.js
  map/page.js        # flat directory view
components/Navbar.js
database/schema.sql
lib/auth.js
lib/db.js
```
