<div align="center">

<img src="frontend/src/assets/CampusCircle%20Logo%20White.png" alt="CampusCircle logo" width="200">

# CampusCircle

**A social app for Purdue students to find their people. Join circles around a class, sport or hobby, plan events, chat with the circle, and message friends directly. Five of us built it for CS 307 in fall 2023, and I fixed it up in 2026.**

[Demo](#demo) · [Run it](#run-it) · [How it works](#how-it-works) · [Limits](#limits) · [Team](#team)

![React 18](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Mapbox](https://img.shields.io/badge/Mapbox_GL-000?logo=mapbox&logoColor=white)

<img src="docs/readme/hero.png" alt="A circle page: group chat on the left, the next event and the member list on the right" width="100%">

</div>

## Why

We wanted to make it easy for students to find people with the same class, sport or hobby, and then plan something with them in the same place.

## Demo

<picture>
  <source type="image/avif" srcset="docs/readme/demo.avif">
  <img src="docs/readme/demo.webp" alt="Joining Climbing Crew from a list of circles, then tapping RSVP on its Bouldering Night, which goes from 1 going to 2, then sending a message in the circle's chat" width="100%">
</picture>

<sub>Everything here is the app's own screens with its demo data: made-up students, circles and messages.</sub>

## What it does

**Plan something together.** Any member can suggest an event. It shows up for everyone once the circle's owner or an admin says yes.

<img src="docs/readme/feature-events.png" alt="A circle's events: Midterm Review with a Going button, and Study Break Pizza waiting for approval. Labels: 'Tap once to RSVP' and 'The owner decides first'" width="100%">

**Choose who finds your circle.** Open it to everyone, or keep it to the people who follow you.

<img src="docs/readme/feature-private.png" alt="The form for starting a circle called Sunday Run Club, with My followers selected. Label: 'Hidden from everyone else'" width="100%">

**Message people who want messages.** Set "Who can message me" to no one, and you drop out of everybody's inbox.

<img src="docs/readme/feature-messages.png" alt="The inbox: four people, then a conversation about going climbing. Label: 'Only people open to messages'" width="100%">

**And the rest:**
- Each circle has its own group chat, and the owner can hand the circle to someone else.
- A 3D map of campus shows pins for your circles' events, and you can RSVP from a pin.
- Profiles have a bio and interests. You can follow people, block them, or report them to the admins.
- There's a dark mode:

<img src="docs/readme/circle-dark.png" alt="The same circle page in dark mode" width="100%">

## Run it

You need Node 18 or newer. Demo mode needs no accounts and no database: the API starts its own MongoDB in memory (it downloads MongoDB the first time) and fills it with made-up data.

In one terminal:

```bash
git clone https://github.com/aakashjariwala/CampusCircle.git
cd CampusCircle/backend
npm install
npm run demo
```

In a second one, from the `CampusCircle` folder:

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000 and log in as `alexr` / `Demo!pass123`. The data resets every time the API starts.

### What needs an account

- **The campus map:** a free [Mapbox](https://account.mapbox.com) token. Copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_MAPBOX_TOKEN`. Without it, the map page shows a note, and you type an event's place instead.
- **Signing up and "forgot password":** both email a code through [EmailJS](https://www.emailjs.com), using the account we set up in 2023. Swap in your own in `Signup.js` and `ForgotPassword.js`. I haven't tested these two since.
- **Keeping your data:** a MongoDB database. Copy `backend/.env.example` to `backend/.env`, fill it in, and run `npm run dev` instead of `npm run demo`.

`backend/.env` has three values:

| Variable | What it's for |
|---|---|
| `MONGO_URI` | MongoDB connection string (the app uses a database named `CampusCircle`) |
| `PORT` | API port. The frontend expects 4000. |
| `SECRET` | Signs the login tokens |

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

## What was hard

- **One kind of message for two kinds of chat.** A circle message is saved with the circle's id. A direct message is saved with both people's ids, so the same code handles both. The catch: our 2023 version sent the browser more than you should see and hid the rest there. The server now checks you're a member, or one of the two people, before it sends anything.
- **Merging five people's work.** About a third of our commits landed on the last two days, and the final merge left `main` unable to start. When I came back in 2026, getting it to run was the first job.
- **Showing it without a database.** The original needed our class database, so nobody else could try it. Demo mode starts the real API on a temporary one, so what you see is the app and not a mockup.

## 2026 remaster

The version we turned in is on the [`college`](../../tree/college) branch (tagged `college-final`). Since then I've redone every page with one design system in light and dark, removed ten unused files, and fixed these:

- **Privacy:** the browser downloaded other people's DMs, user data included password hashes, and circles marked private were saved as public.
- **Chat:** circle chat never showed anyone's messages, new ones vanished after sending, and the inbox kept showing the last conversation.
- **Pages:** reloading sent you back to the home page, pages crashed without a Mapbox token, and one event at a typed place stopped the map's other pins from loading.
- **Buttons:** join, leave, follow and approve didn't update the page, and deleting your account never finished.
- **Reports:** any message with a quote mark in it broke.

## Limits

This is a class project to run on your own computer. **Don't put it online as it is:**

- The user routes don't check who's calling. Anyone who can reach the API can list users, edit a profile, or set a new password for an account if they know its email.
- Any logged-in user can open the admin pages, and the API's full circle list includes private ones.
- Blocking someone adds them to a list, but doesn't stop their messages yet. People outside a circle can't read its chat, but the API lets them post to it.

Smaller things:

- New messages from other people show up when you reload, not live.
- Only events placed by clicking the map get a pin.
- There are no automated tests.

The first one to fix is the login check on the user routes, since most of the others build on it.

## Team

Built in fall 2023 by five students. Who did what, from the commit history:

- **[Orlando Otero](https://github.com/OrlandoOtero02):** project setup, creating circles, login and accounts, following and blocking, and the campus map.
- **[Rudis Sprenne](https://github.com/rsprenne):** joining and leaving, search, private circles, and messaging.
- **Jooheon Lee:** the admin page, reports, and deleting accounts.
- **Amrita Vivek:** email codes, password reset, events, the member list, and changing a circle's owner.
- **[Aakash Jariwala](https://github.com/aakashjariwala):** profiles, settings, dark mode, and the inbox for direct messages, built on Rudis's messaging. Then the 2026 remaster.

This is my fork. The original is [OrlandoOtero02/CampusCircle](https://github.com/OrlandoOtero02/CampusCircle).
