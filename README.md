# CLARIX

**A verified builder network for your college.** Students and passouts sign in with their college Google account, showcase the projects and startups they're building, post open roles, apply to join each other's teams, find mentors and message each other, all inside their own college's community.

🔗 **Live app:** https://vibe-coder-zz.vercel.app
🎥 **Demo video:** [Watch on Google Drive](https://drive.google.com/file/d/1r0kwwGRV1lpaEvdpyN8bEK70a_ZkOt2q/view?usp=sharing)

---

## Features

- ✅ **College-verified sign-in**: only Google Workspace accounts (e.g. `name@college.edu.in`) can join. The email domain decides your college, and you only ever see people, projects and events from your own college.
- 🚀 **Projects & startups**: post what you're building with its stage, tech stack and links.
- 📨 **Open roles & applications**: list the roles you need (e.g. "Frontend developer, 5 hrs/week"). Members apply with a short note, and the owner accepts or declines.
- 👥 **People directory**: browse students and passouts by skill, branch, status and what they're looking for (teammates, co-founder, internship…).
- 🤝 **Mentorship**: passouts and seniors can mark themselves "open to mentoring". Juniors send a request, and the mentor accepts or declines.
- 💬 **Messages**: one-on-one chat with anyone from your college, with unread counts.
- 📅 **Events**: any member can post a hackathon, workshop or meetup for their college.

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
│   │   ├── controllers/      # auth, mentor logic
│   │   ├── middleware/       # JWT + verified-college check
│   │   ├── utils/            # input sanitizers
│   │   ├── models/           # User, Project, Application, MentorRequest, Event, Message
│   │   ├── routes/           # /api/* route definitions
│   │   └── server.js         # entry point
│   └── frontend/             # React app (Create React App)
│       └── src/
│           ├── components/   # Layout, Sidebar, ProjectCard, ProfileForm, ui
│           ├── context/      # AuthContext (session state)
│           ├── pages/        # Home, Projects, People, Mentors, Messages, Events, …
│           └── services/     # api.js: all backend calls
└── render.yaml               # Render blueprint for the backend
```

---

## Running locally

**Prerequisites:** Node.js 20+, a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works), a Google OAuth Client ID, and a college Google account to sign in with.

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
| `ALLOWED_COLLEGE_DOMAINS` | Optional. Only these college domains may sign in, e.g. `vit.edu.in,iitb.ac.in`. Empty means any Google Workspace domain |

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

All routes are prefixed with `/api` and, except `auth/google` and `health`, need `Authorization: Bearer <token>`. Every route is scoped to the signed-in user's college.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/google` | Sign in with a college Google ID token |
| GET | `/auth/me` | Current user |
| PUT | `/users/me` | Update own profile (also completes onboarding) |
| GET | `/users?q=&status=&skill=&mentor=1` | People directory |
| GET | `/users/:id` | A member's profile and projects |
| GET / POST | `/projects` | List (`?q=&kind=&hiring=1&mine=1`) / create projects |
| GET / PUT / DELETE | `/projects/:id` | View / edit / delete (owner only for edit and delete) |
| POST | `/projects/:id/apply` | Apply to an open role |
| GET | `/projects/applications/incoming` | Applications to my projects |
| GET | `/projects/applications/mine` | Applications I sent |
| PATCH / DELETE | `/projects/applications/:id` | Owner accepts or rejects / applicant withdraws |
| GET | `/mentors` | Members open to mentoring |
| POST | `/mentors/request` | Request mentorship |
| GET | `/mentors/my-requests`, `/mentors/incoming` | Sent / received requests |
| PATCH | `/mentors/request/:id` | Mentor accepts or rejects |
| GET | `/messages` | My conversations |
| GET | `/messages/:userId` | Conversation with a member |
| POST | `/messages` | Send a message |
| GET / POST | `/events` | List / post college events |
| DELETE | `/events/:id` | Delete (poster only) |
| GET | `/health` | Health check |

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

- **Who can sign in:** Google only returns a hosted domain (`hd`) for Google Workspace accounts, so colleges whose email runs on Microsoft 365 or another provider can't sign in yet. Personal Gmail accounts are always rejected.
- **Passouts** need a college account that still works (many colleges keep alumni addresses active).
- Privacy policy: https://vibe-coder-zz.vercel.app/privacy
