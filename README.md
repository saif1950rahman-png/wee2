# Ember & Oak — Restaurant Website

A complete restaurant website: marketing pages, an online reservation form backed
by a real database, and an admin panel to manage the menu and reservations.

**Stack:** plain HTML5 / CSS3 / vanilla JS on the frontend, Node.js + Express backend,
Firebase Firestore for data, Firebase Authentication for the admin login. No build
step, no framework — open the files and read them.

```
restaurant-site/
├── public/                 ← everything the browser loads
│   ├── index.html           Home
│   ├── menu.html             Menu (loads items from the API)
│   ├── reservation.html      Booking form
│   ├── contact.html          Contact form
│   ├── admin.html            Admin login + dashboard
│   ├── css/style.css         All styles, one file
│   └── js/
│       ├── main.js           Public site behaviour (nav, menu render, forms)
│       ├── admin.js          Admin dashboard logic
│       └── firebase-config.js  Firebase client keys (for admin login only)
├── lib/
│   ├── firebase.js           Shared Firebase Admin init (used everywhere)
│   └── routes.js             All API routes as one Express Router (shared)
├── netlify/functions/
│   └── api.js                Wraps lib/routes.js as a Netlify Function
├── netlify.toml              Netlify build + redirect config
├── server.js                 Local/Render entry point — mounts lib/routes.js
├── seed.js                   Optional: populates sample menu items
├── package.json
├── .env.example
└── firestore.rules          Locks the database to server-only access
```

The API logic lives in **one place** (`lib/routes.js`) and gets mounted two ways:
locally/on Render via `server.js` (a real Express server), or on Netlify via
`netlify/functions/api.js` (a serverless function). Pick whichever host you deploy to
— no code changes needed either way.

---

## 1. Firebase setup (~5 minutes)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project** → name it (e.g. "ember-and-oak") → finish the wizard.
2. **Enable Firestore:** left sidebar → *Build → Firestore Database* → *Create database* → start in **production mode** → pick a region.
3. **Enable Authentication:** left sidebar → *Build → Authentication* → *Get started* → enable the **Email/Password** provider.
4. **Create your admin account:** in Authentication → *Users* tab → *Add user* → enter the email/password you'll use to log into `/admin.html`.
5. **Get a service account key (for the backend):** ⚙️ *Project settings* → *Service accounts* → *Generate new private key* → this downloads a JSON file.
   - Rename it `serviceAccountKey.json` and place it in the project root (same folder as `server.js`).
   - This file is already listed in `.gitignore` — never commit it or share it publicly.
6. **Get your web app config (for the admin login page):** ⚙️ *Project settings* → *General* → scroll to *Your apps* → click the `</>` web icon → register an app (no hosting needed) → copy the `firebaseConfig` object.
   - Paste those values into `public/js/firebase-config.js`, replacing the `REPLACE_WITH_...` placeholders.
7. **Deploy the security rules:** easiest way — open Firestore Database → *Rules* tab in the console, paste the contents of `firestore.rules`, and click *Publish*. (This blocks all direct browser access to the database — all reads/writes go through your backend.)

---

## 2. Run it locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
cd restaurant-site
npm install
cp .env.example .env      # optional, only needed for the alternate credential method below
npm run seed               # populates ~12 sample menu items so the site isn't empty
npm start
```

Open **http://localhost:3000** — the homepage, menu, reservation, and contact pages
are all live and talking to your real Firestore database.

Open **http://localhost:3000/admin.html** and log in with the admin email/password
you created in step 1.4. From there you can add/edit/delete menu items and see
incoming reservations and messages.

For auto-restart on file changes during development: `npm run dev` (uses nodemon).

---

## 3. How the pieces connect

- **Public pages** (`index.html`, `menu.html`, `reservation.html`, `contact.html`)
  are static HTML — fast to load, good for SEO. They fetch live data via `fetch()`
  calls to `/api/menu`, and POST form submissions to `/api/reservations` and `/api/contact`.
- **`server.js`** validates every incoming request server-side (never trusts the
  browser), writes to Firestore, and serves the `public/` folder as static files.
- **Admin routes** (`POST/PUT/DELETE /api/menu`, `GET /api/reservations`, etc.) require
  a Firebase Auth ID token in the `Authorization: Bearer <token>` header. `admin.js`
  gets that token automatically after you sign in — you don't need to touch it.
- **Firestore collections created automatically:** `menu`, `reservations`, `messages`.

---

## 4. Customizing for a client

- **Branding & copy:** restaurant name, address, phone, and hours appear in the
  `<footer>` and info cards of every HTML page — find-and-replace across the 5 files.
- **Colors/fonts:** all design tokens are CSS variables at the top of `public/css/style.css`
  (`:root { --charcoal, --ember, --gold, ... }`). Change them once, the whole site updates.
- **Photos:** the circular "plate" placeholders (`<div class="plate">`) are labeled
  stand-ins so the layout is complete without stock photography. Swap them for real
  `<img>` tags once the client sends photos — the CSS class can stay on a wrapping
  `<div>` or be dropped in favor of `<img class="dish-photo">` with a couple of new
  CSS rules (border-radius: 50%; object-fit: cover; aspect-ratio: 1/1;).
- **Reservation time slots:** edit the `<select id="res-time">` options in `reservation.html`.

---

## 5. Deploying

The site works two ways, both included in this repo:

### Option A — Netlify (static pages + serverless function)

Netlify doesn't run a persistent `node server.js` process, so the API layer runs
as a **Netlify Function** instead. This repo is already set up for it:

- `netlify.toml` — tells Netlify to publish the `public/` folder and run
  `netlify/functions/api.js` as a serverless function.
- `netlify/functions/api.js` — wraps the exact same routes from `lib/routes.js`
  (nothing duplicated — the local server and the Netlify function share one codebase).
- A redirect rule rewrites `/api/*` → `/.netlify/functions/api/:splat`, so the
  frontend's `fetch('/api/menu')` calls work unchanged, no frontend code to edit.

**Steps:**

1. Push this project to a GitHub/GitLab/Bitbucket repo (Netlify deploys from Git —
   drag-and-drop won't run the function build step reliably, so Git-based deploy
   is the reliable path here).
2. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** →
   pick your repo. Netlify auto-detects `netlify.toml`, so build settings are already correct
   (publish directory `public`, functions directory `netlify/functions`, build command `npm install`).
3. Before the first deploy (or right after, then redeploy), go to **Site configuration →
   Environment variables** and add:
   - `FIREBASE_SERVICE_ACCOUNT` — paste your entire `serviceAccountKey.json` content
     as one line (same value you'd use for Render — see step 1.5 above). Do **not**
     upload the actual `serviceAccountKey.json` file to your repo; the function
     reads it from this env var instead.
4. Deploy. Netlify gives you a URL like `https://ember-and-oak.netlify.app`.
5. **Authorize the domain in Firebase:** Firebase console → *Authentication → Settings
   → Authorized domains* → add your Netlify domain (and any custom domain you attach later).
   Skipping this step blocks admin login with an `auth/unauthorized-domain` error.
6. Visit `https://your-site.netlify.app` for the public site and `/admin.html` for the
   admin panel. Run `npm run seed` locally first (pointed at the same Firebase project)
   so the menu isn't empty — seeding runs against Firestore directly, not through the site.

**Testing the function locally before you deploy** (optional but recommended):
```bash
npm install -g netlify-cli
netlify dev
```
This runs the static site *and* the function together at `http://localhost:8888`,
exactly like production, using your local `.env` / `serviceAccountKey.json`.

**Custom domain:** Site configuration → Domain management → Add a domain — Netlify
handles HTTPS automatically. Remember to add that domain to Firebase's authorized
domains list too (step 5).

### Option B — Render / Railway / a VPS (persistent Node server)

If you'd rather run the plain `server.js` Express app instead of serverless functions:

- **Render** (free tier available): New → Web Service → connect your repo →
  Build command `npm install` → Start command `npm start` → add the
  `FIREBASE_SERVICE_ACCOUNT` environment variable (same value as above).
- **Railway / Fly.io / a VPS**: same idea — set `FIREBASE_SERVICE_ACCOUNT` as an
  env var, run `npm install && npm start`.

Either option works identically from the frontend's point of view — `lib/routes.js`
is the single source of truth for the API either way.

---

## 6. What's built vs. stubbed

**Fully built and working:** all 4 public pages, reservation + contact forms with
client- and server-side validation, admin login, full menu CRUD, reservations list
with status updates (pending/confirmed/cancelled) and delete, contact messages list,
mobile responsive layout, sticky "Book Table" CTA, semantic HTML + meta tags for SEO.

**Stubbed / needs client input before launch:**
- Photography — placeholder "plate" tiles stand in for real dish/interior photos.
- Firebase project — you must create your own (step 1) and drop in real keys; the
  repo ships with placeholder config values that won't connect to anything.
- Google Maps embed — the contact page has a placeholder tile labeled with the
  address instead of a live embedded map (needs a Maps API key to wire up).
