<div align="center">

<img src="frontend/src/assets/CampusCircle%20Logo%20White.png" alt="CampusCircle logo" width="200">

# CampusCircle

**A social app for Purdue students to find their people. Join circles around a class, sport or hobby, plan events on a campus map, chat with the circle, and message friends directly. Built by a team of five for CS 307 (software engineering) at Purdue, with React, Express and MongoDB.**

[Run it](#run-it) · [How it works](#how-it-works) · [2026 remaster](#2026-remaster) · [Team](#team)

![React 18](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Mapbox](https://img.shields.io/badge/Mapbox_GL-000?logo=mapbox&logoColor=white)

<img src="docs/readme/hero.png" alt="A circle page: group chat, upcoming events with RSVP, and the member list" width="100%">

</div>

> **Remastered in 2026.** I came back to this class project to fix its bugs and redo the UI. The version we turned in is on the [`college`](../../tree/college) branch, unchanged. See [2026 remaster](#2026-remaster) for what changed.

<sub>Screenshots use the demo data from <code>backend/demo.js</code>: made-up students, circles and messages.</sub>

## What it does

- **Circles.** Create public or private circles, search the ones you're in, and browse ones you can join. Private circles only show up for people who follow the owner.
- **Events.** Plan an event inside a circle, picking the spot on a 3D Mapbox map of campus. The circle owner or an admin approves it, then members can RSVP from the circle page or the map.
- **Chat and DMs.** Each circle has a group chat, and the inbox holds one-to-one conversations. You can turn DMs off in settings, and switch to dark mode.
- **People.** Profiles with a bio and interests; follow and block other students; report someone to the admins.
- **Purdue only.** Sign-up needs a `@purdue.edu` email, a strong password and an age of 16+. Passwords are hashed with bcrypt and sessions use JWTs.

<p align="center">
  <img src="docs/readme/home.png" alt="My circles: the circles you're in, with search and a form to start a new circle" width="49%">
  <img src="docs/readme/inbox.png" alt="Inbox: people on the left, a direct message thread on the right" width="49%">
</p>
<p align="center">
  <img src="docs/readme/profile.png" alt="Your profile: bio, interests and the people you follow" width="49%">
  <img src="docs/readme/circle-dark.png" alt="The circle page in dark mode" width="49%">
</p>

## Demo

<img src="docs/readme/demo.gif" alt="Logging in, sending a message in the Intramural Soccer circle chat, reading a DM in the inbox, then browsing circles in Discover" width="100%">

## Run it

Needs Node 18+. Demo mode runs the API on an in-memory MongoDB with made-up data, so you don't need a database.

```bash
cd backend && npm install && npm run demo      # API on :4000 with demo data
cd frontend && npm install && npm start        # app on :3000, proxies /api to :4000
```

Log in as `alexr` / `Demo!pass123`. The demo data resets every time the API starts.

To use a real database, copy `backend/.env.example` to `backend/.env`, fill it in, and run `npm run dev` in `backend/` instead.

| Variable | What it's for |
|---|---|
| `MONGO_URI` | MongoDB connection string (the app uses a database named `CampusCircle`) |
| `PORT` | API port (the frontend proxies to 4000) |
| `SECRET` | Signs the login JWTs |

The map needs a Mapbox access token (free at mapbox.com). Copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_MAPBOX_TOKEN` before `npm start`. Without it, the map spots show a short note instead, and everything else works.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg">
  <img src="docs/readme/architecture-light.svg" alt="How the parts connect: the React app, with contexts for auth, circles and events, calls the Express API with a JWT, which stores data in MongoDB through Mongoose. The app loads map tiles from Mapbox GL.">
</picture>

| Path | What it is |
|---|---|
| `backend/server.js` | Express app: routes for circles, events, users, messages and reports. |
| `backend/models/` | Mongoose schemas: `User` (signup and login rules live here), `Circle`, `Event`, `Message`, `Report`. |
| `backend/controllers/`, `backend/routes/` | One controller and router per resource. `middleware/requireAuth.js` checks the JWT on every protected route. |
| `backend/demo.js` | Demo mode: starts an in-memory MongoDB, seeds it, then starts the server. |
| `frontend/src/pages/` | One component per page: home, circle, discover, map, inbox, profile, settings, people, admin. |
| `frontend/src/index.css`, `context/ThemeModeContext.js` | The 2026 design: color tokens for light and dark mode, and the MUI theme. |
| `frontend/src/context/`, `frontend/src/hooks/` | Auth, circle and event state, plus login, signup and logout hooks. |

## 2026 remaster

What changed since the [`college`](../../tree/college) branch (tagged `college-final`):

**Bugs fixed**
- Reloading or opening a link while logged in sent you back to the home page.
- Circle chat never showed anyone's messages, and new messages vanished after sending. The server now picks the messages you're allowed to read; before, the browser downloaded other people's DMs and filtered them itself.
- API responses for users included their password hashes.
- The circle and map pages crashed without a Mapbox token.
- Join, Leave and Delete on a circle didn't update the page, and Delete didn't ask first.
- Switching conversations in the inbox kept showing the old one.
- Dark mode only applied while the Settings page was open; the DM setting always showed blank; follow buttons always said "Follow".
- Approving an event also called a circle route that didn't exist, and approving or rejecting didn't update the list.
- Reports were parsed by splitting the request's JSON on quote marks, so any message with a quote broke.
- The Admin link showed for everyone. "Send message" on a profile didn't open that conversation.

**UI**
- A new design system in `index.css` with light and dark themes, Inter type, and consistent cards, forms and spacing.
- Rebuilt every page: a cleaner navbar with an account menu, circle cards with search, a circle page with chat, events and members side by side, a two-pane inbox with chat bubbles, and new profile, people, settings, login and admin pages.
- Initial avatars instead of the logo as everyone's profile picture, a favicon, and a real page title.
- Removed ten files that nothing used anymore.

**Still rough.** Several user routes in the API don't check who's calling (for example, editing a profile or reading someone's blocked list), and the admin routes don't check `isAdmin`. Fixing that means reworking the auth layer, which is more than a cleanup.

## Team

Built in fall 2023 by [Orlando Otero](https://github.com/OrlandoOtero02), Rudis Sprenne, Jooheon Lee, Amrita Vivek and Aakash Jariwala. The original repo is [OrlandoOtero02/CampusCircle](https://github.com/OrlandoOtero02/CampusCircle).

I built the profile and settings pages (editing a profile, interests, dark mode, DM preferences) and the inbox with direct messages.
