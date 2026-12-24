# NicheLink — Internship Submission & Demo Guide

Use this guide when presenting your project to your internship mentor, submitting deliverables, or walking through the codebase during review.

---

## 1. Alignment with 4-Week Brief

| Week | Brief Goal | Implemented Files |
| --- | --- | --- |
| **Week 1** | Foundation, Auth & RBAC | `server/src/models/User.js`, `server/src/middleware/auth.js`, `server/src/routes/authRoutes.js`, `client/src/context/AuthContext.jsx`, `LandingPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx` |
| **Week 2** | Tribes, Rich-Text CRUD & Nested Comments | `Community.js`, `Post.js`, `Comment.js`, `communityRoutes.js`, `postRoutes.js`, `commentRoutes.js`, `RichTextEditor.jsx` (Quill 2), `CommentThread.jsx`, `FeedPage.jsx`, `TribesPage.jsx`, `TribeDetailPage.jsx`, `PostDetailPage.jsx` |
| **Week 3** | Real-Time Messaging & Project Match | `Conversation.js`, `Message.js`, `Project.js`, `socket/socketHandler.js`, `messageRoutes.js`, `projectRoutes.js`, `SocketContext.jsx`, `MessagesPage.jsx`, `ProjectsPage.jsx` |
| **Week 4** | Stripe Subscriptions & Deployment | `config/stripe.js`, `subscriptionRoutes.js`, `PricingPage.jsx`, `BillingSuccessPage.jsx`, `AdminPage.jsx`, `render.yaml`, `client/vercel.json`, `docs/openapi.json`, `docs/NicheLink.postman_collection.json` |

---

## 2. Demo Walkthrough Script (5 Minutes)

1. **Landing Page (`/`)**: Show the problem statement (remote isolation), curated Tribes preview, feature architecture, and Free vs Pro pricing.
2. **RBAC Gate as `FreeMember`** (`alex@nichelink.io` / `Demo@123`):
   - Browse public Tribes and read a post with nested comments.
   - Try clicking **New Post** or opening **Messages** → show the server-enforced Pro upgrade prompt (`PRO_REQUIRED`).
   - Click a Pro-only Tribe (*Founders Inner Circle*) → show the lock screen.
3. **Stripe Sandbox Upgrade**:
   - Navigate to `/pricing`, click **Upgrade to Pro**, complete the checkout/sandbox flow → verify redirect to `/billing/success` and immediate promotion to `ProMember` with a refreshed JWT.
4. **Publishing & Nested Comments as `ProMember`** (`maya@nichelink.io` / `Demo@123`):
   - Publish a rich-text Quill post with formatting + an image upload.
   - Add a nested reply on an existing thread.
5. **Real-Time Socket.io Messaging**:
   - Open two browser windows (`maya@nichelink.io` and `david@nichelink.io`).
   - Send messages back and forth — point out instant delivery, online green indicator, and typing indicator without refreshing.
6. **Project Match Board (`/projects`)**:
   - Post a collaboration request and apply from another Pro account.
7. **Admin Panel (`/admin`)** (`admin@nichelink.io` / `Admin@123`):
   - Show platform KPIs, live RBAC role dropdown, and Tribe creation/deletion.
8. **API Docs (`/api/docs`) & Postman**:
   - Open `http://localhost:5000/api/docs` or import `docs/NicheLink.postman_collection.json`.

---

## 3. Screenshots Checklist for Your Report
- Landing Page hero & Tribes preview
- Community Feed with Tribe sidebar
- Quill Rich-Text Post Composer modal
- Post Detail with multi-level nested comment thread
- Split-pane Socket.io Messages showing two accounts online
- Project Match board & Applicants view
- Pricing page & Billing Success upgrade screen
- Admin Dashboard KPIs & RBAC table
- Interactive API docs (`/api/docs`) or Postman test run

---

## 4. Common Mentor Viva Questions & Short Answers

- **Why JWT instead of sessions?** Stateless authentication scales cleanly across horizontally deployed REST APIs and pairs naturally with Socket.io handshake auth (`socket.handshake.auth.token`).
- **How is RBAC enforced securely?** On the *backend* via `protect`, `authorize('Admin')`, and `requireProOrAdmin` middleware — frontend hiding is only for UX.
- **How do nested comments work in MongoDB?** Each `Comment` stores an optional `parentComment` `ObjectId` referencing another `Comment`. `buildTree()` in `commentRoutes.js` converts the flat query into a recursive tree in `O(n)` time.
- **How are XSS attacks prevented on rich-text posts?** Server-side HTML sanitization via `sanitize-html` (`server/src/utils/sanitizeHtml.js`) strips `<script>` and unsafe attributes before persisting Quill HTML.
- **Why mount the Stripe webhook before `express.json()`?** Stripe signature verification (`stripe.webhooks.constructEvent`) requires the exact raw request buffer; parsing JSON first breaks the cryptographic signature check.
- **What happens when Stripe or Cloudinary keys aren't set?** Graceful fallbacks activate: local `server/uploads/` stores images, and a built-in sandbox checkout simulator tests the entire upgrade & JWT-refresh lifecycle.
