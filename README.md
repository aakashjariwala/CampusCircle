<div align="center">

<img src="frontend/src/assets/CampusCircle%20Logo%20White.png" alt="CampusCircle logo" width="200">

# CampusCircle

**A social app for Purdue students to find their people. Join circles around a class, sport or hobby, plan events on a campus map, chat with the circle, and message friends directly. Built by a team of five for CS 307 (software engineering) at Purdue, with React, Express and MongoDB.**

[Run it](#run-it) · [How it works](#how-it-works) · [Team](#team)

![React 18](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Mapbox](https://img.shields.io/badge/Mapbox_GL-000?logo=mapbox&logoColor=white)

<img src="docs/readme/hero.png" alt="Home: the circles you're in, with a search bar, member counts and Leave buttons" width="100%">

</div>

<sub>Screenshots use the demo data from <code>backend/demo.js</code>: made-up students, circles and messages.</sub>

## What it does

- **Circles.** Create public or private circles, search the ones you're in, and browse ones you can join. Private circles only show up for people who follow the owner.
- **Events.** Plan an event inside a circle, picking the spot on a 3D Mapbox map of campus. An admin approves events before they go live, and everyone can RSVP from the map.
- **Chat and DMs.** Each circle has a group chat, and the inbox holds one-to-one conversations. You can turn DMs off in settings.
- **People.** Profiles with a bio, interests and photo; follow and block other students; report problems to admins.
- **Purdue only.** Sign-up needs a `@purdue.edu` email, a strong password and an age of 16+. Passwords are hashed with bcrypt and sessions use JWTs.

<p align="center">
  <img src="docs/readme/inbox.png" alt="Inbox: a direct message thread between two students" width="49%">
  <img src="docs/readme/join.png" alt="Join Circles: circles you can join, and a form to create a new public or private circle" width="49%">
</p>

## Demo

<img src="docs/readme/demo.gif" alt="Logging in, opening the Intramural Soccer circle and its chat, reading a DM in the inbox, then browsing circles to join" width="100%">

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

The map needs a Mapbox access token (free at mapbox.com). Copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_MAPBOX_TOKEN` before `npm start`. Everything else works without it.

## How it works

```mermaid
flowchart LR
  ui["React app<br/>(contexts for auth, circles, events)"] -->|/api with JWT| api["Express API"]
  api --> db[("MongoDB<br/>via Mongoose")]
  ui -->|map tiles| mapbox["Mapbox GL"]
```

| Path | What it is |
|---|---|
| `backend/server.js` | Express app: routes for circles, events, users, messages and reports. |
| `backend/models/` | Mongoose schemas: `User` (signup and login rules live here), `Circle`, `Event`, `Message`, `Report`. |
| `backend/controllers/`, `backend/routes/` | One controller and router per resource. `middleware/requireAuth.js` checks the JWT on every protected route. |
| `backend/demo.js` | Demo mode: starts an in-memory MongoDB, seeds it, then starts the server. |
| `frontend/src/pages/` | One component per page: home, circle, join, map, inbox, profile, settings, users, admin. |
| `frontend/src/context/`, `frontend/src/hooks/` | Auth, circle and event state, plus login, signup and logout hooks. |

## Team

Built in fall 2023 by [Orlando Otero](https://github.com/OrlandoOtero02), Rudis Sprenne, Jooheon Lee, Amrita Vivek and Aakash Jariwala. The original repo is [OrlandoOtero02/CampusCircle](https://github.com/OrlandoOtero02/CampusCircle).

I built the profile and settings pages (editing a profile, interests, dark mode, DM preferences) and the inbox with direct messages.
