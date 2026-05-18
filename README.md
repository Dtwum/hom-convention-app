# HOM Convention — Armour Bearers Portal

**House of Miracles Ministries | Convention Guest Services System**

---

## What's Built

A full guest-services web app for your June convention, with:

### Guest Portal
- ✅ Account creation (with hotel, room, password strength rules)
- ✅ Dashboard showing all active service statuses
- ✅ Laundry service — submit items, track status, confirm receipt
- ✅ Forex exchange — request currency, see estimated rate, confirm receipt of cedis
- ✅ Excursion trips — browse, register, unregister
- ✅ Service history on profile page

### Admin Portal (Armour Bearers)
- ✅ Command dashboard with live activity feed and stats
- ✅ Guest management — check-in toggle, search, filter by hotel
- ✅ Laundry management — update status, add team notes, confirm delivery
- ✅ Forex management — set actual rate from accounts dept, update status
- ✅ Trip management — create trips, view registrations, departure + return roll call
- ✅ Team management — invite Armour Bearers via email, manage team
- ✅ Notification toasts for every action
- ✅ Search and filter on every module

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Guest | abena@example.com | Test1234! |
| Guest | emmanuel@example.com | Test1234! |
| Guest | sarah@example.com | Test1234! |
| Admin (Leader) | leader@hom.org | Admin1234! |
| Admin (Bearer) | bearer1@hom.org | Bearer1234! |

---

## Deploy to Vercel — Step by Step

### Step 1: Get the code onto GitHub

1. Create a new repository at https://github.com/new
   - Name it: `hom-convention-app`
   - Set it to Private
   - Click "Create repository"

2. On your computer, open a terminal and run:

```bash
# Navigate to the project folder
cd hom-convention-app

# Initialize git
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit — HOM Convention App"

# Add your GitHub repo as remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/hom-convention-app.git

# Push to GitHub
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to https://vercel.com and sign in (or create a free account)
2. Click **"Add New Project"**
3. Click **"Import Git Repository"**
4. Select your `hom-convention-app` repo
5. Vercel auto-detects Vite — no changes needed
6. Click **"Deploy"**
7. Wait ~60 seconds — your app is live! ✅

Vercel gives you a URL like: `https://hom-convention-app.vercel.app`

### Step 3: Set a Custom Domain (optional)

In your Vercel project → **Settings → Domains** → Add your domain

---

## Running Locally (for development)

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Open in browser
# http://localhost:5173
```

---

## Data Storage

Currently uses **localStorage** (browser storage) — perfect for a convention where:
- All team members use the same device/browser, OR
- You use one central admin device for admin tasks

### Upgrading to a Real Database (for multi-device use)

For a proper multi-device production setup, replace `DataContext.jsx` with API calls to one of these free/cheap backends:

| Option | Cost | Complexity |
|--------|------|-----------|
| **Supabase** | Free tier | Low — just add env vars |
| **Firebase Firestore** | Free tier | Low |
| **PlanetScale** (MySQL) | Free tier | Medium |
| **Neon** (Postgres) | Free tier | Medium |

**Recommended: Supabase** — create tables matching the data structure in `DataContext.jsx` and replace `dispatch` calls with `supabase.from('table').insert/update`.

---

## Project Structure

```
hom-convention-app/
├── index.html
├── vite.config.js
├── vercel.json
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── globals.css
    ├── contexts/
    │   ├── AuthContext.jsx      # Login, register, session
    │   ├── DataContext.jsx      # All app data + state
    │   └── NotificationContext.jsx
    ├── screens/
    │   ├── AuthScreen.jsx       # Login + Register
    │   └── AdminSetup.jsx       # First-time admin setup
    ├── portals/
    │   ├── GuestPortal.jsx      # Guest sidebar layout
    │   └── AdminPortal.jsx      # Admin sidebar layout
    └── modules/
        ├── guest/
        │   ├── GuestDashboard.jsx
        │   ├── GuestLaundry.jsx
        │   ├── GuestForex.jsx
        │   ├── GuestTrips.jsx
        │   └── GuestProfile.jsx
        └── admin/
            ├── AdminDashboard.jsx
            ├── AdminGuests.jsx
            ├── AdminLaundry.jsx
            ├── AdminForex.jsx
            ├── AdminTrips.jsx
            └── AdminTeam.jsx
```

---

## Inviting New Armour Bearers

As the leader, in the Admin Portal:
1. Go to **Team Management**
2. Click **"Invite Armour Bearer"**
3. Enter their email address
4. They log in with that email + default password `Bearer1234!`
5. On first login they are prompted to complete their name and phone
6. They get full admin access

---

## Future Enhancements (Phase 2)

- Real-time push notifications (Firebase Cloud Messaging or Supabase Realtime)
- Email notifications on service status change (Resend or SendGrid)
- Airport arrival tracking module
- QR code check-in for guests
- PDF export of trip manifests and roll call
- PWA support (installable on phones like a native app)
- Dark mode
