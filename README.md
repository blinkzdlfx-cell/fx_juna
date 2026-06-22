# FXJuna

Smart Binary Options Trading Journal.

## Setup

### 1. Firebase Auth
1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Email/Password authentication in Firebase Console
3. Copy your Firebase config and paste it in `fx_juna/js/firebase.js`

### 2. Neon Database
1. Create a database at [neon.tech](https://neon.tech)
2. Copy your Neon connection string
3. Paste it in `fx_juna/js/neon.js`:
```javascript
const NEON_CONNECTION_STRING = "postgres://user:pass@ep-xxx.region.neon.tech/dbname?sslmode=require";
```
4. Run the SQL in `fx_juna/schema.sql` in your Neon SQL editor

### 3. Serve the App
Serve the `fx_juna` folder with any static host (Netlify, Vercel, etc.).

## Tech Stack

- **Auth**: Firebase (Email/Password)
- **Database**: Neon DB (PostgreSQL) - accessed directly from browser
- **Frontend**: Vanilla JS (ES modules)
- **Fallback**: localStorage when Neon is not configured

## Auth Features

- **Email Verification**: `verify-email.html` - Send and verify email
- **Password Reset**: `forgot-password.html` - Reset password via email
- **Change Email**: `change-email.html` - Update email address

## How It Works

1. User signs up/logs in with Firebase
2. App creates/links a user record in Neon DB using Firebase UID
3. All data (sessions, trades, notes) is stored in Neon DB
4. If Neon is not configured, app falls back to localStorage

## Notes

- Trade logic is fully restored
- Only one schema file: `fx_juna/schema.sql`
- No separate backend needed