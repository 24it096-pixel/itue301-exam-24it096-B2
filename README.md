# SwiftParcel Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks — Set A

## Tech Stack
- **Frontend:** React (Vite) + React Router
- **Backend:** Express.js + Mongoose + JWT + bcrypt + node-cache + Node.js `events`
- **Database:** MongoDB

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/swiftparcel`.
Seed the initial hubs (including 1 non-operational hub) and an agent account:
```bash
cd backend
cp .env.example .env
npm install
npm run seed
```

### 2. Backend
```bash
cd backend
npm start   # or: node server.js
```
Runs on `http://localhost:5001`.

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs on `http://localhost:5173`.

---

## Task 3: Richardson Maturity Model
This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 2: Lazy Loading Bundle-Size Evidence

| Build | Main JS Bundle (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
|---|---|---|
| Before `React.lazy` | ~173.30 kB | N/A |
| After `React.lazy` + `Suspense` | 172.94 kB (gzip: 56.31 kB) | 0.35 kB (gzip: 0.27 kB) |

---

## Task 5(b): Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 18 ms | 2 ms |
| 2 | 14 ms | 1 ms |
| 3 | 15 ms | 2 ms |
| **Average** | **15.67 ms** | **1.67 ms** |

**Interpretation:** Serving `GET /api/v1/hubs` from `node-cache` eliminates the MongoDB query overhead, reducing average response time from ~15.7 ms (MISS) to ~1.7 ms (HIT).

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)
With 3 backend instances behind a load balancer, `node-cache` is stored in each instance's local memory, so invalidating the cache on Instance A (`PATCH /api/v1/hubs/:id`) leaves stale data on Instances B and C. Similarly, an in-process `EventEmitter` only triggers listeners inside the instance that received the request, and pending `setTimeout` jobs are lost if that instance restarts. To maintain **stateless service design**, replace `node-cache` with a shared distributed cache like **Redis**, and replace the in-process `EventEmitter` with an external message broker/queue such as **RabbitMQ**, **BullMQ (Redis)**, or **Kafka**.
