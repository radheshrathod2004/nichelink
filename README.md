# NicheLink — Community Platform for Remote Workers

NicheLink is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) community platform connecting remote workers through curated micro-communities ("Tribes"), rich-text discussions with nested comments, real-time 1-on-1 messaging via Socket.io, a Pro-only Project Match collaboration board, and tiered Stripe subscriptions.

---

## Key Features

- **Phase 1 — Authentication & RBAC**
  - JWT authentication + BCrypt password hashing
  - Four roles: `Guest`, `FreeMember`, `ProMember`, `Admin`
  - Express middleware guarding routes by authentication, role, and active subscription tier
- **Phase 2 — Niche Communities ("Tribes") & Content Management**
  - Join/leave curated remote-work Tribes (public & Pro-exclusive)
  - Full Post CRUD with **Quill** rich-text editor, server-side HTML sanitization, and image uploads (**Cloudinary** with local `/uploads` fallback)
  - Recursive **nested comments** with reply threading and likes
  - **Saved Posts / Bookmarks** (`Saved` tab + bookmark toggles persisted in MongoDB) & **My Tribes** feed filter
  - Global frontend state via **React Context API** (`AuthContext`, `CommunityContext`, `SocketContext`, `ToastContext`, `ThemeContext`)
- **Phase 3 — Real-Time Messaging & Project Match**
  - Persistent 1-on-1 Direct Messaging powered by **Socket.io** (instant delivery, online presence, typing indicators, read receipts, unread badges)
  - **Project Match / Job Board** where Pro members post and apply to remote collaboration requests across 12 sectors
- **Phase 4 — Tiered Subscriptions (Stripe Sandbox)**
  - **Free Tier:** Browse & read public Tribes and posts
  - **Pro Tier:** Create posts & comments, join Pro-only Tribes, unlimited DMs, post/apply to Project Match opportunities
  - **Stripe Checkout** integration (plus automatic built-in sandbox simulation mode when Stripe keys are omitted in local dev)
- **All-Sector Remote Work Portals (`/portals`)**
  - 12 working sector portals spanning Tech & Engineering, Design & UX, Writing & Content, Creative & Video Media, Marketing & Growth, Sales & Partnerships, Finance & Accounting, Healthcare & Telehealth, Education & EdTech, Legal & Compliance, HR & People Ops, and Operations & Consulting
  - Each portal aggregates live **Discussions**, **Tribes**, **Jobs & Projects**, and **Sector Peers** with direct Socket.io DM links
- **Learning Roadmaps & Progress Tracker (`/roadmaps`)**
  - 6 curated career roadmaps mapped to Sector Portals with milestone phases, external resources, per-user progress bars, smart "Up Next" step recommendations, and persistent study notes
- **Reputation & Contribution System (`/leaderboard`)**
  - Automatic points for posts, answers/replies, helpful likes received (no self-like farming), roadmap milestones, and collaboration listings
  - Auto-unlocked badges (*Beginner Contributor*, *Problem Solver*, *Top Mentor*, *Community Leader*), **Weekly & All-Time Leaderboards**, and live reputation scores on posts, comments, and profiles
- **UX & Admin Polish**
  - Persistent **Dark Mode** toggle (with system preference detection and anti-flash initialization)
  - Route-based code splitting (`React.lazy` + `Suspense`) & LAN/smartphone dev proxy
  - **Admin Dashboard** with platform KPIs, Tribe creation/deletion (Admin-only), and user role management

---

## Architecture & Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router v6, Tailwind CSS, Lucide Icons, Quill, Axios, Socket.io-client |
| Backend | Node.js, Express.js, Socket.io, Mongoose, JWT, BCrypt, Multer, Helmet, Sanitize-HTML |
| Database | MongoDB (local or MongoDB Atlas) |
| Media | Cloudinary (falls back to local `server/uploads/` in dev) |
| Payments | Stripe Checkout & Webhooks (falls back to built-in sandbox flow in dev) |

---

## Project Structure

```text
nichelink/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance & interceptors
│   │   ├── components/      # Reusable UI, SectorIcon, RichTextEditor, CommentThread, Modals
│   │   ├── context/         # AuthContext, CommunityContext, SocketContext, ToastContext, ThemeContext
│   │   └── pages/           # Landing, Feed, Portals, PortalDetail, Tribes, PostDetail, Messages, Projects, Pricing, Admin
│   └── vercel.json          # SPA rewrite config for Vercel
├── server/                  # Express + Socket.io backend
│   ├── src/
│   │   ├── config/          # DB, Cloudinary, Stripe
│   │   ├── middleware/      # JWT Auth, RBAC, Multer upload, Error handler
│   │   ├── models/          # 8 Mongoose schemas (+ SectorPortal)
│   │   ├── routes/          # REST API routes (+ /api/portals, /api/docs)
│   │   ├── seeds/           # Sample data seeder
│   │   ├── socket/          # Socket.io real-time handlers
│   │   └── utils/           # Token & HTML sanitization helpers
│   └── .env.example
├── docs/
│   ├── API_DOCUMENTATION.md # Full REST endpoint & Socket.io event reference
│   └── ER_DIAGRAM.md        # Visual Mermaid ER diagram & schema notes
├── render.yaml              # Render deployment blueprint
└── package.json             # Monorepo convenience scripts
```

---

## Local Setup

### 1. Prerequisites
- Node.js `>= 18`
- MongoDB (local installation or free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 2. Install Dependencies
```bash
npm install
npm run install:all
```

### 3. Configure Environment Variables

Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/nichelink
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# Optional: Stripe Sandbox (if empty, built-in sandbox simulation activates)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
PRO_MONTHLY_PRICE_USD=19

# Optional: Cloudinary (if empty, images save to server/uploads/)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Edit `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Seed Demo Data (Optional, Recommended)
```bash
npm run seed
```

#### Demo Accounts (created by `npm run seed` — 12 Portals, 15 Tribes, 14 Posts, 12 Sector Projects)
| Role | Email | Password | Sector |
| --- | --- | --- | --- |
| **Admin** | `admin@nichelink.io` | `Admin@123` | Operations & Consulting |
| **ProMember** | `maya@nichelink.io` | `Demo@123` | Tech & Engineering |
| **ProMember** | `david@nichelink.io` | `Demo@123` | Writing & Content |
| **ProMember** | `sofia@nichelink.io` | `Demo@123` | Design & UX |
| **ProMember** | `priya@nichelink.io` | `Demo@123` | Finance & Accounting |
| **ProMember** | `marcus@nichelink.io` | `Demo@123` | Sales & Partnerships |
| **ProMember** | `nina@nichelink.io` | `Demo@123` | Healthcare & Telehealth |
| **FreeMember** | `alex@nichelink.io` | `Demo@123` | Tech & Engineering |

### 5. Run the Application
```bash
# Run both server (port 5000) and client (port 5173) concurrently
npm run dev
```

Or run them in separate terminals:
```bash
npm run dev:server
npm run dev:client
```

Open `http://localhost:5173`.

---

## Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [OpenAPI 3.0 Spec](docs/openapi.json) (also served interactively at `http://localhost:5000/api/docs`)
- [Postman Collection](docs/NicheLink.postman_collection.json)
- [Entity-Relationship (ER) Diagram](docs/ER_DIAGRAM.md)
- [Internship Submission & Viva Guide](docs/INTERNSHIP_SUBMISSION_GUIDE.md)

---

## Deployment Guide

### Backend → Render
1. Push this repository to GitHub.
2. Create a new **Blueprint** or **Web Service** on [Render](https://render.com) pointing to `server/` (see `render.yaml`).
3. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), and optional `STRIPE_*` / `CLOUDINARY_*` keys.
4. Set Build Command to `npm install` and Start Command to `npm start`.

### Frontend → Vercel (or Netlify)
1. Import the repo into [Vercel](https://vercel.com) and set **Root Directory** to `client`.
2. Add environment variables:
   - `VITE_API_URL=https://your-render-api.onrender.com/api`
   - `VITE_SOCKET_URL=https://your-render-api.onrender.com`
3. Deploy — `client/vercel.json` handles React Router SPA rewrites automatically.

### Stripe Webhook (Production)
Configure a webhook endpoint in the Stripe Dashboard pointing to:
`https://your-render-api.onrender.com/api/subscriptions/webhook`
Listen for events:
- `checkout.session.completed`
- `customer.subscription.deleted`
- `customer.subscription.updated`
