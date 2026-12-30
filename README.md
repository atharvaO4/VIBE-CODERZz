# CLARIX

**A career roadmap and mentorship platform that connects college students with seniors working in the field they want to get into.**

Students get a structured weekly / monthly / semester roadmap toward their career goal and can request a senior as their mentor. Seniors accept or reject requests and guide their mentees through in-app messaging. Admins post workshops, hackathons and other events for everyone.

🔗 **Live app:** https://vibe-coder-zz.vercel.app
🎥 **Demo video:** [Watch on Google Drive](https://drive.google.com/file/d/1r0kwwGRV1lpaEvdpyN8bEK70a_ZkOt2q/view?usp=sharing)

---

## Features

**For students**
- 🗺️ **Career roadmap**: weekly, monthly and semester tasks built around your career goal, with progress tracking
- 🤝 **Find a mentor**: browse available seniors by company and domain and send a mentorship request
- 💬 **Messaging**: chat one-on-one with mentors
- 📅 **Events**: see upcoming workshops, hackathons, masterclasses and bootcamps

**For seniors / mentors**
- 📥 Review incoming mentorship requests and **accept or reject** them
- 💬 Message mentees directly
- 🔁 Toggle your availability and switch between student and senior roles from your profile

**For admins**
- 📢 Create and delete events
- 👥 View all users on the platform

**Accounts**
- Sign in with **Google** or with **email and password**
- JWT-based sessions with role-based access (student, senior, admin)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, `@react-oauth/google` |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT, bcrypt password hashing, Google Identity Services |
| Hosting | Vercel (frontend), Render (backend) |

```
Browser ──► Vercel (React) ──► Render (Express API) ──► MongoDB Atlas
                 │                      ▲
                 └── Google Sign-In ────┘ (ID token verified on the server)
```

---

## Project structure

```
.
├── clarix/
│   ├── backend/              # Express API
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # auth, roadmap, mentor logic
│   │   ├── middleware/       # JWT protect + role authorization
│   │   ├── models/           # User, Roadmap, MentorRequest, Event, Message
│   │   ├── routes/           # /api/* route definitions
│   │   └── server.js         # entry point
│   └── frontend/             # React app (Create React App)
│       └── src/
│           ├── components/   # Layout, Sidebar, Toast
│           ├── context/      # AuthContext (session state)
│           ├── pages/        # Landing, Login, Register, dashboards, etc.
│           └── services/     # api.js: all backend calls
└── render.yaml               # Render blueprint for the backend
```

---

## Running locally

**Prerequisites:** Node.js 20+, a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works), and optionally a Google OAuth Client ID.

### 1. Clone

```bash
git clone https://github.com/atharvaO4/VIBE-CODERZz.git
cd VIBE-CODERZz/clarix
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values below
npm run dev              # starts on http://localhost:5001 with auto-reload
```

`clarix/backend/.env`

| Variable | Description |
|---|---|
| `PORT` | `5001` (port 5000 is taken by AirPlay on macOS) |
| `MONGO_URI` | MongoDB connection string, e.g. `mongodb+srv://user:pass@cluster.mongodb.net/clarix` |
| `JWT_SECRET` | Any long random string |
| `JWT_EXPIRE` | Token lifetime, e.g. `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID (same as the frontend's) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated. Default `http://localhost:3000` |

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm start                # opens http://localhost:3000
```

`clarix/frontend/.env`

| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Backend URL, e.g. `http://localhost:5001/api` |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |

> **Google Sign-In:** in Google Cloud Console → Credentials, add `http://localhost:3000` (and your deployed frontend URL) under **Authorized JavaScript origins** for your client ID.

---

## API overview

All routes are prefixed with `/api`. 🔒 = requires `Authorization: Bearer <token>`.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Create an account (student or senior) |
| POST | `/auth/login` | public | Email + password login |
| POST | `/auth/google` | public | Login / sign-up with a Google ID token |
| GET | `/auth/me` | 🔒 | Current user |
| PUT | `/users/me` | 🔒 | Update profile / switch role |
| GET | `/users` | 🔒 admin | List all users |
| GET | `/roadmap` | 🔒 student | Get (or create) your roadmap |
| PATCH | `/roadmap/task/:taskId` | 🔒 student | Toggle a task done / undone |
| POST | `/roadmap/regenerate` | 🔒 student | Regenerate roadmap from your goal |
| GET | `/mentors` | 🔒 | List available seniors |
| POST | `/mentors/request` | 🔒 student | Send a mentorship request |
| GET | `/mentors/my-requests` | 🔒 student | Your sent requests |
| GET | `/mentors/incoming` | 🔒 senior | Requests sent to you |
| PATCH | `/mentors/request/:id` | 🔒 senior | Accept / reject a request |
| GET | `/events` | 🔒 | List events |
| POST | `/events` | 🔒 admin | Create an event |
| DELETE | `/events/:id` | 🔒 admin | Delete an event |
| GET | `/messages/:userId` | 🔒 | Conversation with a user |
| POST | `/messages` | 🔒 | Send a message |
| GET | `/health` | public | Health check |

---

## Deployment

**Backend → Render** (Web Service)
- Root directory: `clarix/backend` · Build: `npm install` · Start: `npm start`
- Health check path: `/api/health`
- Environment: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `GOOGLE_CLIENT_ID`, `CLIENT_URL` (your Vercel URL). Don't set `PORT`, Render provides it.
- In MongoDB Atlas → Network Access, allow `0.0.0.0/0` (Render has no fixed IP).

**Frontend → Vercel**
- Root directory: `clarix/frontend` (Create React App preset)
- Environment: `REACT_APP_API_URL` (your Render URL + `/api`) and `REACT_APP_GOOGLE_CLIENT_ID`, then redeploy

> On Render's free plan the backend sleeps after 15 minutes of inactivity, so the first request afterwards can take 30–50 seconds.

---

## Notes

- Roadmaps are currently generated from a goal-based template. Swapping in an AI-generated roadmap is planned (`controllers/roadmapController.js`).
- Admin accounts can't be created through sign-up. Set a user's `role` to `admin` directly in the database.
- Privacy policy: https://vibe-coder-zz.vercel.app/privacy
