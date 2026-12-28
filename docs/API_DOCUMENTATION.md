# NicheLink — API Documentation

Base URL (local): `http://localhost:5000/api`

Protected endpoints require the header:
```http
Authorization: Bearer <JWT_TOKEN>
```

---

## Roles (RBAC)
- `Guest` — Unauthenticated visitor (read-only access to public endpoints)
- `FreeMember` — Authenticated free user (read-only access to public Tribes/posts)
- `ProMember` — Paid subscriber (post, comment, join Pro Tribes, DM, Project Match)
- `Admin` — Full platform access (create/manage Tribes, moderate content, manage roles)

---

## 1. Health & Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check + active feature flags (Stripe/Cloudinary mode) |
| `POST` | `/api/auth/register` | Public | Register a new `FreeMember` account and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + user profile |
| `POST` | `/api/auth/logout` | Public | Client logout confirmation endpoint |
| `GET` | `/api/auth/me` | Auth | Get current authenticated user profile & joined Tribes |
| `PUT` | `/api/auth/profile` | Auth | Update name, headline, bio, location, skills, avatar |
| `GET` | `/api/auth/members` | Auth | List community members (for starting DMs) |

---

## 2. Communities / Tribes (`/api/communities`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/communities` | Optional Auth | List Tribes (`?search=`, `?category=`, `?tier=free\|pro`) |
| `GET` | `/api/communities/:idOrSlug` | Optional Auth | Get a single Tribe with details |
| `POST` | `/api/communities` | **Admin** | Create a new Tribe |
| `PUT` | `/api/communities/:id` | **Admin** | Update Tribe details, rules, or Pro-only status |
| `DELETE` | `/api/communities/:id` | **Admin** | Delete a Tribe and clean up related posts/comments |
| `POST` | `/api/communities/:id/join` | Auth (`Pro`/`Admin` for Pro Tribes) | Join a Tribe |
| `POST` | `/api/communities/:id/leave` | Auth | Leave a Tribe |

---

## 3. Posts (`/api/posts`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/posts` | Optional Auth | List posts (`?community=`, `?search=`, `?sort=newest\|popular`, `?page=`, `?limit=`) |
| `GET` | `/api/posts/:id` | Optional Auth | Get single post with author & Tribe metadata |
| `POST` | `/api/posts` | **ProMember / Admin** | Create a rich-text post (supports multipart image upload) |
| `PUT` | `/api/posts/:id` | **Author / Admin** | Update a post (optional new image upload) |
| `DELETE` | `/api/posts/:id` | **Author / Admin** | Delete a post and its nested comments |
| `POST` | `/api/posts/:id/like` | Auth | Toggle like on a post |
| `POST` | `/api/posts/:id/save` | Auth | Toggle bookmark / save on a post |
| `GET` | `/api/posts/saved/me` | Auth | List current user's bookmarked posts |
| `POST` | `/api/posts/upload-image` | **ProMember / Admin** | Upload inline image (Cloudinary or local fallback) |

---

## 4. Nested Comments (`/api/comments`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/comments/post/:postId` | Optional Auth | Fetch nested comment tree for a post |
| `POST` | `/api/comments` | **ProMember / Admin** | Create top-level comment or reply (`parentComment`) |
| `PUT` | `/api/comments/:id` | **Author / Admin** | Edit a comment |
| `DELETE` | `/api/comments/:id` | **Author / Admin** | Delete a comment and its nested replies |
| `POST` | `/api/comments/:id/like` | Auth | Toggle like on a comment |

---

## 5. Direct Messaging (`/api/messages`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/messages/conversations` | Auth | List user's conversations with unread counts |
| `GET` | `/api/messages/conversation/:userId` | **ProMember / Admin** | Get or create conversation & load message history |
| `POST` | `/api/messages` | **ProMember / Admin** | Send a message (persists to DB & broadcasts via Socket.io) |
| `PUT` | `/api/messages/read/:conversationId` | **ProMember / Admin** | Mark messages in a conversation as read |

---

## 6. Project Match / Collaboration Board (`/api/projects`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/projects` | Optional Auth | List collaboration opportunities (`?category=`, `?status=`, `?search=`) |
| `POST` | `/api/projects` | **ProMember / Admin** | Post a new collaboration request |
| `PUT` | `/api/projects/:id` | **Author / Admin** | Update or close a listing |
| `DELETE` | `/api/projects/:id` | **Author / Admin** | Delete a listing |
| `POST` | `/api/projects/:id/apply` | **ProMember / Admin** | Apply to collaborate with a short pitch |

---

## 7. Subscriptions & Billing (`/api/subscriptions`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/subscriptions/status` | Auth | Get current plan, Stripe mode, and pricing details |
| `POST` | `/api/subscriptions/create-checkout-session` | Auth | Create Stripe Checkout session (or sandbox session URL) |
| `POST` | `/api/subscriptions/verify-session` | Auth | Verify checkout completion and upgrade user to `ProMember` |
| `POST` | `/api/subscriptions/cancel` | Auth | Downgrade from `ProMember` back to `FreeMember` |
| `POST` | `/api/subscriptions/webhook` | Stripe Signature | Handle `checkout.session.completed` & subscription lifecycle events |

---

## 8. Admin (`/api/admin`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | **Admin** | Overview counts (users, Pro users, Tribes, posts, messages, projects) |
| `GET` | `/api/admin/users` | **Admin** | List all users |
| `PUT` | `/api/admin/users/:id/role` | **Admin** | Update a user's role / subscription tier |

---

## 9. Sector Portals (`/api/portals`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/portals` | Optional Auth | List all 12 remote sector portals (`?group=`, `?search=`) with live Tribe, post, project & member counts |
| `GET` | `/api/portals/:idOrSlug` | Optional Auth | Full working sector hub payload: portal details, linked Tribes, recent Posts, open Projects/Jobs & Members |
| `POST` | `/api/portals` | **Admin** | Create a new Sector Portal |
| `DELETE` | `/api/portals/:id` | **Admin** | Delete a Sector Portal and unlink associated Tribes/Projects/Users |

---

## 10. Learning Roadmaps & Progress Tracker (`/api/roadmaps`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/roadmaps` | Optional Auth | List learning roadmaps (`?sector=`, `?level=`, `?search=`) with personal progress & summary KPIs |
| `GET` | `/api/roadmaps/:idOrSlug` | Optional Auth | Full roadmap with milestones, completed steps, notes & recommended `nextStep` |
| `POST` | `/api/roadmaps/:id/toggle-step` | Auth | Toggle completion of a milestone step (`{ stepId }`) |
| `PUT` | `/api/roadmaps/:id/notes` | Auth | Save personal study notes for a roadmap |
| `POST` | `/api/roadmaps/:id/reset` | Auth | Reset completed steps on a roadmap |
| `POST` | `/api/roadmaps` | **Admin** | Create a new learning roadmap |
| `DELETE` | `/api/roadmaps/:id` | **Admin** | Delete a roadmap and its associated progress records |

---

## 11. Reputation & Contribution System (`/api/reputation`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reputation/leaderboard` | Optional Auth | Weekly or all-time rankings (`?period=weekly\|alltime`), badges, rules & signed-in user rank |
| `GET` | `/api/reputation/me` | Auth | Current user's score, weekly points, rank, badges, stats & recent point activity log |

---

## Socket.io Real-Time Events

Connect with `auth: { token: "<JWT_TOKEN>" }`.

| Event | Direction | Payload | Description |
| --- | --- | --- | --- |
| `online_users` | Server → Client | `string[]` (user IDs) | Broadcast active online users |
| `join_conversation` | Client → Server | `conversationId` | Join a private chat room |
| `leave_conversation` | Client → Server | `conversationId` | Leave a private chat room |
| `send_message` | Client → Server | `{ recipientId, text }` | Persist & emit message in real time (Pro/Admin verified) |
| `new_message` | Server → Client | `{ message, conversationId }` | Delivered instantly to sender & recipient |
| `typing` | Client → Server | `{ conversationId, recipientId }` | Notify recipient user is typing |
| `stop_typing` | Client → Server | `{ conversationId, recipientId }` | Clear typing indicator |
| `user_typing` | Server → Client | `{ conversationId, userId }` | Received by peer |
| `user_stop_typing` | Server → Client | `{ conversationId, userId }` | Received by peer |
