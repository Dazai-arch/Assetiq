# AssetIQ Lite
An IT asset tracker that records which employee has each device, its status and its assignment history.

## Features
- Sign up, log in and password reset (new accounts are view-only)
- Add, edit, delete, search and filter assets
- Assign and return assets, with history
- Dashboard with status and category summaries
- Light and dark mode

## Technologies
MongoDB, Mongoose, Express, React (Vite), Node.js, JWT, bcrypt, Axios

## Architecture
React client -> REST API (`/api`) -> Express -> MongoDB

## Setup
Needs Node.js 18+ and a MongoDB Atlas connection string.

```
cd server
npm install
cp .env.example .env   # fill in your values
npm run seed           # creates the admin
npm run dev
```
In a second terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

## AI development experience
Base code and the auth/UI update were generated with Claude.

Code0 tasks:
1. Date validation: Code0 added a Mongoose validator for future purchase dates. Its error message had a prefix, which was handled in the error handler.
2. Category dropdown: Code0 replaced the text filter. Its version had duplicate and disappearing options, fixed with Claude's help.

## Known limitations
- Password reset links are printed in the server terminal, not emailed.
- No limit on repeated login attempts.
- View-only users may still see some controls; the server rejects changes.
