# HelpDesk — Support Ticket Management System

A full-stack mini helpdesk where **users** raise and track support tickets and **administrators** manage, prioritise, assign and resolve them. The project includes a production-style Express/MongoDB API, a React frontend, automated API tests, event-driven activity logging, optional email notifications via Resend, and deployment documentation.

> **Live app:** _to be added after deployment_  
> **API health check:** `GET https://helpdesk-tms.vercel.app/api/v1/health`  
> **GitHub repository:** https://github.com/Wiredbrat/ticket-management-

---

## Features

### User

- Register and log in
- Create tickets with title, description, category and priority
- View and search their own tickets
- Edit or delete their own tickets while the ticket is `OPEN`
- Add comments to their own tickets
- Follow status changes through the activity timeline and dashboard

### Admin

- View all tickets across all users
- Search, filter, sort and paginate tickets
- Update status and priority
- Assign or unassign an administrator
- Respond to any ticket
- View dashboard statistics and charts

### Platform

- JWT authentication in an HTTP-only cookie, with Bearer-token fallback for API clients
- Strict role and ownership checks on the backend
- Zod validation and centralised error handling
- Event-driven activity log and optional Resend email notifications
- Jest + Supertest integration tests using an in-memory MongoDB
- React frontend with real-API and local-mock modes

---

## Technologies used

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Zustand, React Hook Form, Zod, Tailwind CSS, Recharts, Lucide React, Sonner |
| Backend | Node.js, Express, JavaScript ES modules, Mongoose, Zod, JWT, bcrypt, Helmet, CORS, express-rate-limit |
| Database | MongoDB / MongoDB Atlas |
| Email | Resend REST API (native `fetch`; no SMTP/Nodemailer) |
| Testing | Jest, Supertest, `mongodb-memory-server` |
| Deployment | Vercel Services (single project), or Render API + Vercel frontend, MongoDB Atlas |

---

## Project structure

```text
.
├── src/                     React frontend
│   ├── pages/               User, admin and auth pages
│   ├── components/          Reusable UI, tickets, comments, dashboard
│   ├── services/            Axios API layer and mock adapter
│   ├── store/               Zustand auth/ticket/theme stores
│   ├── routes/              Protected and role-based routing
│   └── utils/               Permissions, normalizers, formatting, errors
├── backend/
│   ├── scripts/             First-admin seed script
│   ├── src/
│   │   ├── config/          Environment and constants
│   │   ├── db/              MongoDB connection
│   │   ├── routes/          REST route definitions
│   │   ├── controllers/     HTTP request/response layer
│   │   ├── services/        Business logic, events and email
│   │   ├── middlewares/     Auth, roles, Zod validation, limits, errors
│   │   ├── models/          Mongoose schemas and indexes
│   │   └── utils/           Responses, errors, cookies, query helpers
│   ├── tests/               Jest + Supertest integration tests
│   └── server.js            API entry point
├── docs/
│   ├── API.md               Full REST API reference
│   ├── postman_collection.json
│   ├── DATABASE_DESIGN.md
│   └── DEPLOYMENT.md
├── render.yaml             Render blueprint (alternative deployment)
├── vercel.json             Vercel Services config (single-project deployment)
└── README.md
```

---

## Quick start

### Prerequisites

- Node.js 18+
- npm
- MongoDB Atlas URI or a local MongoDB instance
- Optional: Resend API key and verified sender for email notifications

### 1. Clone and install

```bash
git clone https://github.com/Wiredbrat/ticket-management-.git
cd ticket-management-

npm install
cd backend && npm install && cd ..
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Fill in at least:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/helpdesk
JWT_SECRET=replace-with-a-long-random-string
CLIENT_URL=http://localhost:5173
```

Optional email settings:

```env
RESEND_API_KEY=re_...
EMAIL_FROM=HelpDesk <no-reply@your-verified-domain.com>
```

Create the first administrator:

```bash
npm run seed:admin
```

### 3. Configure the frontend

In the project root:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:4000/api/v1
VITE_USE_MOCKS=false
```

### 4. Run both apps

Terminal 1 — API:

```bash
cd backend
npm run dev
```

Terminal 2 — frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

Demo accounts in mock mode:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@helpdesk.com` | `Admin@123` |
| User | `user@helpdesk.com` | `User@123` |

With the real backend, register a user normally and create the first admin with `npm run seed:admin`.

---

## Testing and build

```bash
cd backend
npm test        # 17 integration tests, all using an in-memory MongoDB

cd ..
npm run build   # production frontend bundle in dist/
```

Tests never touch production data. Email delivery is disabled while `NODE_ENV=test`.

---

## Documentation

- [REST API reference](./docs/API.md)
- [Postman collection](./docs/postman_collection.json)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Deployment guide and live links](./docs/DEPLOYMENT.md)
- [Backend setup and deployment notes](./backend/README.md)

---

## Implementation decisions

1. **Two separate apps.** The React app and Express API have their own `package.json` files so they can be deployed independently.
2. **Layered backend.** Routes only map URLs, controllers handle HTTP, services own business rules, and models own persistence. This keeps validation, authorization and side effects testable.
3. **Role safety by construction.** Public registration is validated with `.strip()`, so a client cannot supply `role`, `createdBy`, `assignedTo` or an id. The first admin is intentionally created by a seeded script.
4. **HTTP-only JWT cookie.** The browser never stores the token in `localStorage`. A `Bearer` fallback is accepted for Postman, scripts and tests.
5. **Ownership and status locks.** A user can only read/edit/delete their own tickets; edit and delete are limited to `OPEN` tickets. Users cannot change status, priority or assignment.
6. **Synchronous audit writes.** Activity rows are written inside the main service operation before domain events are emitted. The event listener is idempotent, so the log does not disappear if an in-memory listener misses an event.
7. **Optional email.** Resend is called through a small wrapper. Missing credentials or delivery failures are logged but never fail the user's request.
8. **Server-side list handling.** Searching, filtering, sorting and pagination happen in MongoDB, not in the browser, so the API behaves consistently for UI and API clients.
9. **Tolerant query strings.** Empty form values such as `status=` are treated as “no filter” instead of invalid enum values.

---

## Environment variables

### Backend (`backend/.env.example`)

| Variable | Description |
| --- | --- |
| `PORT` | API port, default `4000` |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB Atlas/local connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `COOKIE_SECRET` | Secret used by `cookie-parser` |
| `CLIENT_URL` | Deployed frontend origin for CORS |
| `RESEND_API_KEY` | Optional Resend API key |
| `EMAIL_FROM` | Verified Resend sender address |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First admin seed credentials |

### Frontend (`.env.example`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base API URL, e.g. `http://localhost:4000/api/v1` |
| `VITE_USE_MOCKS` | `false` for the real API; `true` for local browser-only mock data |

---

## Submission checklist

- [x] Complete source code
- [x] README with setup, technologies and implementation decisions
- [x] API documentation and Postman collection
- [x] Database design explanation
- [x] Automated backend tests
- [x] React frontend and production build
- [x] GitHub repository URL — https://github.com/Wiredbrat/ticket-management-
- [ ] Live deployment URLs — add after deployment
