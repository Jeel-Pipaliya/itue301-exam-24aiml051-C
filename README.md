# SwiftParcel — Courier Booking & Tracking System (Set A)

**Course:** ITUE301: Advanced Web Development Frameworks  
**Roll Number / Batch:** `24AIML051` — Batch `C`  
**Stack:** React (Vite) + Express.js + MongoDB with Mongoose (`jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`)

---

## Folder Structure

```text
itue301-exam-24aiml051-C/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   └── routes/
│       ├── adminRoutes.js
│       ├── authRoutes.js
│       ├── hubRoutes.js
│       └── parcelRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AdminPanel.jsx
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## MongoDB Setup Steps (MongoDB Atlas or Local)

1. **Create a MongoDB Atlas cluster** (or start a local MongoDB instance on `mongodb://127.0.0.1:27017`).
2. Copy `backend/.env.example` to `backend/.env` and set your environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/swiftparcel?retryWrites=true&w=majority
   JWT_SECRET=your_strong_secret_key
   ```
3. **Seed initial hubs and demo accounts** (seeds 4 hubs including 1 hub with `isOperational: false`, plus demo customer and agent accounts):
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   - Demo Customer: `customer@swiftparcel.in` / `Customer@123` (role: `customer`)
   - Demo Agent: `agent@swiftparcel.in` / `Agent@123` (role: `agent`)
   - Demo Admin: `admin@swiftparcel.in` / `Admin@123` (role: `admin`)

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start        # or: node server.js
```
The Express API runs at `http://localhost:5000` with endpoints under `/api/v1/`.

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and run the dev server (or production build):
   ```bash
   cd frontend
   npm install
   npm run dev      # development server
   npm run build    # production bundle
   ```

---

## Task 2: Lazy Loading Bundle-Size Measurement (`npm run build`)

`AgentPanel` is loaded via `React.lazy(() => import('./pages/AgentPanel'))` wrapped in `<Suspense fallback={<div>Loading agent tools...</div>}>` so customers never download agent-only code on initial page load.

| Build Variant | Main JS Bundle (`index-*.js`) | Gzipped Size | Separate `AgentPanel` Chunk |
| :--- | :---: | :---: | :---: |
| **Before lazy loading** (static import) | `180.04 kB` | `57.85 kB` | None (bundled in main) |
| **After lazy loading** (`React.lazy` + `Suspense`) | `188.92 kB` | `60.54 kB` | `AgentPanel` `5.37 kB` (`gzip: 2.12 kB`), `AdminPanel` `6.64 kB` (`gzip: 2.14 kB`) |

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model.  
It models distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) using appropriate HTTP verbs (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without returning HATEOAS hypermedia control links (Level 3).

---

## Task 5(b): `GET /api/v1/hubs` Cache Response-Time Evidence

Measured across 3 `MISS` requests (cache empty / invalidated via `PATCH /api/v1/hubs/:id`) and 3 immediate `HIT` requests served from `node-cache` (60s TTL):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :---: | :---: | :---: |
| 1 | `74.57 ms` | `2.48 ms` |
| 2 | `51.20 ms` | `2.83 ms` |
| 3 | `57.61 ms` | `2.91 ms` |
| **Average** | **`61.13 ms`** | **`2.74 ms`** |

**Interpretation:** Cache `HIT` responses are over **22× faster** than `MISS` responses because they serve the serialized hub list directly from in-memory `node-cache` without incurring MongoDB Atlas network round-trip and query execution latency.

---

## Task 5(c): Event-Driven Non-Blocking Notification Log

`POST /api/v1/parcels` emits `parcel-booked` and immediately returns `201` while `listeners/notificationListener.js` executes its 2-second simulated SMS delay asynchronously:

```text
[NOTIFY] start 2026-12-08T08:48:06.019Z | Queuing SMS notification to customer@swiftparcel.in for trackingId=SP17967196859121448, destination=Surat
[POST] /api/v1/parcels 201 151.84 ms
[NOTIFY] done 2026-12-08T08:48:08.027Z | SMS notification sent to customer@swiftparcel.in for trackingId=SP17967196859121448 (Surat)
```

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent because each instance maintains an isolated cache, so invalidating `hubs:all` on instance 1 leaves stale hub data cached on instances 2 and 3. Similarly, an in-process `EventEmitter` only dispatches events inside the single Node.js process that received the request, risking lost background SMS jobs if that process crashes or restarts. To achieve stateless service design where any instance can serve any request identically, replace `node-cache` with a shared external cache such as **Redis** and replace the in-process `EventEmitter` with a durable distributed message broker or job queue such as **RabbitMQ**, **Kafka**, or **BullMQ** (backed by Redis).
