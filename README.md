# AssetIQ Lite
An IT asset tracker that records which employee has each device, its status and its assignment history.

## Features
- Sign up, log in and password reset (new accounts are view-only)
- Add, edit, delete, search and filter assets
- Assign and return assets, with history
- Dashboard with status and category summaries
- Light and dark mode
- Admin and view-only roles

## Technologies
MongoDB, Mongoose, Express, React (Vite), Node.js, JWT, bcrypt, Axios

## Architecture
React client -> REST API (`/api`) -> Express -> MongoDB

## Setup
Needs Node.js 18+ and a MongoDB Atlas connection string.

**1. Create a file named `.env` inside the `server` folder** with these variables:

```
PORT=5000
MONGO_URI=your_atlas_connection_string
JWT_SECRET=use_a_long_random_string
ADMIN_EMAIL=admin@assetiq.com
ADMIN_PASSWORD=choose_a_password
```

Replace the placeholders with your own values. Keep `PORT` as `5000`, because the client expects it, and add a database name such as `assetiq` to the connection string.

To generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Never commit `.env`.

**2. Start the backend**
```
cd server
npm install
npm run seed           # creates the admin
npm run dev
```

**3. Start the frontend** in a second terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

## User roles
| Role | Can do |
|---|---|
| Viewer (default for new sign-ups) | View the dashboard, assets and history |
| Admin | Also add, edit, delete, assign and return assets |

The first admin is created by `npm run seed`, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

To make another user an admin:
1. The user signs up.
2. In MongoDB Atlas, open the `users` collection and change their `role` from `viewer` to `admin`.
3. The user logs out and logs in again.

There is no user management page yet.

## Tests
```
cd server
npm test
```
4 API tests cover login, the future purchase date rule, double assignment and viewer delete access. They use a separate `assetiq_test` database.

## Screenshots
| Home | Login |
|---|---|
| ![Home](screenshots/home.png) | ![Login](screenshots/login.png) |

| Dashboard (light) | Dashboard (dark) |
|---|---|
| ![Light](screenshots/dashboard-light.png) | ![Dark](screenshots/dashboard-dark.png) |

| Assets | Add asset |
|---|---|
| ![Assets](screenshots/assets.png) | ![Add](screenshots/add-asset.png) |

![Asset details](screenshots/details.png)

## AI development experience
The base code, authentication, UI and API tests were generated with Claude. I used Code0 for these activities:

1. **Date validation.** Code0 added a Mongoose validator that rejects future purchase dates and tested it with a temporary script. Review showed the error message would carry an extra prefix, fixed in the error handler.
   - Verified: ran `npm test`, where future dates are rejected on create and update.
   - Outcome: the API returns 400 with a clear message.
2. **Category dropdown.** Code0 replaced the text filter. Its version had duplicate and disappearing options, fixed with Claude's help by loading categories separately.
   - Verified: added assets in two categories, checked for duplicates and switched between filters.
   - Outcome: each category appears once and filtering works.
3. **Password reset review.** Code0 explained the forgot/reset flow and listed possible weaknesses.
   - Verified: checked its claims against `auth.js` (with Claude's help) and tried reusing a reset link.
   - Outcome: rate limiting and email delivery are valid gaps. The inverted expiry claim and several others were wrong. Old login tokens also stay valid after a reset.

## Known limitations
- Password reset links are printed in the server terminal, not emailed.
- No limit on repeated login attempts.
- View-only users may still see some controls, but the server rejects their changes.
- Existing login tokens stay valid for up to 8 hours after a password reset.