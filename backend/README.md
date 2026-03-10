# CivicLink Backend (Free Stack)

Complete modular Node.js + Express + MongoDB backend for CivicLink.

## Free Services/Tools Used

- Node.js + Express (open source)
- MongoDB Community local OR MongoDB Atlas free tier
- Multer local disk storage (no paid cloud dependency)
- Sharp for server-side watermarking

Optional future switch (still can be free tier): Cloudinary or S3-compatible storage.

## Features Implemented

- JWT auth with roles: `citizen`, `staff`, `admin`, `ngo`
- Capture session nonce flow (anti-spoof session control)
- Media upload with strict capture metadata association
- Server-side watermarking using Sharp (GPS + verified UTC timestamp + hash)
- GeoJSON issue location with `2dsphere` index
- Duplicate issue discovery by geospatial radius
- Full issue lifecycle: report, upvote, verify, status updates, dispute, admin review
- Resolution safety window: after staff marks `resolved`, issue stays open for `24h` (configurable) for disputes
- Auto close: if no active dispute exists after the window, issue is auto-moved to `closed` with resolution proof retained
- Staff queue and admin dispute endpoints

## Setup

1. Install dependencies

```bash
cd backend
npm install
```

2. Create environment file

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Run MongoDB locally (or use Atlas free URI in `.env`).

4. Seed demo users + demo issue data (optional)

```bash
npm run seed
```

5. Start backend

```bash
npm run dev
```

API base URL: `http://localhost:5000/api/v1`

Lifecycle config:
- `RESOLUTION_DISPUTE_WINDOW_HOURS` (default `24`)

## Demo Accounts

- citizen: `citizen@civiclink.app` / `password123`
- staff: `staff@civiclink.app` / `password123`
- admin: `admin@civiclink.app` / `password123`
- citizen: `asha@civiclink.app` / `password123`
- citizen: `rohit@civiclink.app` / `password123`
- citizen: `meera@civiclink.app` / `password123`

The seed also inserts demo `issues`, `issue media`, `votes`, `status history`, and one open `dispute`.

## Important Upload Flow

1. `POST /capture/session`
2. `POST /media/upload` with `multipart/form-data`
   - file field name: `file`
   - includes `captureSessionId` and `nonce`
3. `POST /issues` with `mediaIds[]`

## Key Endpoints

- Auth: `/auth/signup`, `/auth/login`, `/auth/refresh`, `/auth/me`, `/auth/logout`
- Capture: `/capture/session`, `/capture/verify`
- Media: `/media/upload`
- Issues:
  - `POST /issues`
  - `GET /issues`
  - `GET /issues/duplicates`
  - `GET /issues/:issueId`
  - `POST /issues/:issueId/upvote`
  - `POST /issues/:issueId/verify`
  - `POST /issues/:issueId/status` (staff/admin)
  - `POST /issues/:issueId/disputes`
  - `POST /issues/disputes/:disputeId/review` (admin)
  - `GET /issues/staff/queue`
  - `GET /issues/admin/disputes`

## Frontend Integration Notes

- Replace mock login/signup with API calls.
- In `ReportIssue.jsx` submit flow:
  - call capture session endpoint first
  - upload images using `FormData`
  - then create issue with returned `mediaIds`
- Use backend duplicate endpoint instead of local dummy duplicate array.

## Security Notes

- Client-stamped canvas text is useful for UX but not trusted.
- Backend metadata + server watermark + hash are the canonical proof.
- Local disk is used to stay fully free; for production durability switch to an object store.
