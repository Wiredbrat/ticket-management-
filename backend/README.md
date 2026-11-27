# HelpDesk API

Production-style REST API for the Support Ticket Management System. It is intentionally a **separate project** from the React frontend in the parent folder.

## Stack

Node.js, Express, Mongoose, Zod, JWT, bcrypt, Resend, Helmet, CORS, express-rate-limit, Jest and Supertest.

## Folder structure

```text
backend/
├── scripts/
│   └── seedAdmin.js
├── src/
│   ├── config/          Environment loading and shared constants
│   │   └── constants/
│   ├── db/              MongoDB connection
│   ├── routes/          Express route definitions
│   ├── controllers/     HTTP request/response handling only
│   ├── services/        Business logic, email and event handling
│   │   └── events/      Event emitter and listeners
│   ├── utils/           Errors, responses, cookies, query helpers, logger
│   ├── middlewares/     Auth, roles, validation, rate limits, error handler
│   │   └── schemas/     Zod request schemas
│   ├── models/          Mongoose schemas and indexes
│   └── app.js           Express application factory
├── tests/               Jest + Supertest integration tests
├── server.js            HTTP entry point
├── .env.example
└── package.json
```

## Setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

```env
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/helpdesk
JWT_SECRET=a-long-random-value
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SECRET=another-long-random-value
RESEND_API_KEY=re_...
EMAIL_FROM=HelpDesk <no-reply@your-verified-domain.com>
ADMIN_NAME=Sarah Chen
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123
```

Leave `RESEND_API_KEY` empty to run without email delivery; the API still works and logs skipped notifications.

### Create the first admin

Public registration always creates a `USER`. Create the first administrator with:

```bash
npm run seed:admin
```

The script upserts the account identified by `ADMIN_EMAIL` and assigns it the `ADMIN` role with a freshly hashed password. Additional admins can be created by repeating this script with different environment values.

### Run locally

```bash
npm run dev    # node --watch server.js
npm start      # production-style start
```

Health check: `GET http://localhost:4000/api/v1/health`.

## Frontend integration

In the frontend root:

```env
VITE_API_URL=http://localhost:4000/api/v1
VITE_USE_MOCKS=false
```

The API sets a secure HTTP-only cookie named `token`:

- Development: `SameSite=Lax`, `Secure=false`
- Production: `SameSite=None`, `Secure=true`

The frontend Axios instance uses `withCredentials: true`. Bearer tokens are also accepted by the API for API clients and tests.

## API endpoints

All routes are prefixed with `/api/v1`.

### Auth

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public — always creates `USER` |
| POST | `/auth/login` | Public |
| POST | `/auth/logout` | Public — clears the cookie |
| GET | `/auth/me` | Authenticated |

### Tickets

| Method | Path | Access |
| --- | --- | --- |
| POST | `/tickets` | Authenticated |
| GET | `/tickets/my-tickets` | Authenticated — own tickets only |
| GET | `/tickets/:ticketId` | Owner or admin |
| PATCH | `/tickets/:ticketId` | Owner, only while `OPEN` |
| DELETE | `/tickets/:ticketId` | Owner, only while `OPEN` |
| POST | `/tickets/:ticketId/comments` | Owner or admin |
| GET | `/tickets/:ticketId/comments` | Owner or admin |
| GET | `/tickets/:ticketId/activity` | Owner or admin |

### Admin

| Method | Path | Description |
| --- | --- | --- |
| GET | `/admin/dashboard` | Aggregated statistics and charts |
| GET | `/admin/tickets` | All tickets with pagination/filtering/sorting |
| GET | `/admin/tickets/:ticketId` | Any ticket |
| PATCH | `/admin/tickets/:ticketId/status` | Change status |
| PATCH | `/admin/tickets/:ticketId/priority` | Change priority |
| PATCH | `/admin/tickets/:ticketId/assign` | Assign/unassign an admin |
| GET | `/admin/admins` | Administrators for assignment dropdown |

### User dashboard

| Method | Path |
| --- | --- |
| GET | `/dashboard/user` |

### List query parameters

`search`, `status`, `priority`, `category`, `assignedTo`, `dateFrom`, `dateTo`, `sortBy`, `sortOrder`, `page`, `limit`.

Allowed sort fields are `createdAt`, `updatedAt`, `title`, `status` and `priority`. Any other sort field is rejected by Zod validation.

### Response envelope

```json
{
  "success": true,
  "message": "Ticket created successfully",
  "data": { "ticket": {} }
}
```

Errors use the same shape with `"success": false` and a safe `message`.

## Security notes

- Registration ignores any client-supplied `role`, `createdBy`, `assignedTo`, `status` or id fields because Zod schemas strip unknown keys.
- All ticket reads/writes verify ownership on the backend.
- Users may only edit/delete their own `OPEN` tickets and cannot change status, priority or assignment.
- Only `ADMIN` users can reach `/admin/*`.
- Assignment accepts only existing users with the `ADMIN` role.
- Passwords are hashed with bcrypt (cost 12).
- Helmet, CORS credentials and authentication rate limits are enabled.

## Events and email

Domain events (`ticket.created`, `ticket.updated`, `ticket.statusChanged`, `ticket.priorityChanged`, `ticket.assigned`, `comment.added`, `ticket.resolved`) are emitted by services through `src/services/events/`.

Critical `ActivityLog` entries are written **synchronously inside the primary service operation** before the event is emitted. The activity listener is idempotent and only writes a fallback log when no pre-persisted `activityLogId` is present, so audit history never depends solely on an in-memory listener.

Email listeners call a small Resend wrapper in `src/services/emailService.js`. Missing credentials or delivery errors are logged and never fail the originating ticket request.

## Tests

Tests use `mongodb-memory-server`, so production data is never touched. Email delivery is disabled while `NODE_ENV=test`, so no Resend messages are sent from the test suite.

```bash
npm test
```

Covered areas: registration role safety, password hashing, login/session restore, authorization, ownership, user edit locks, ticket CRUD, comments, activity logs, admin status/priority/assignment, filtering, pagination, dashboards and admin listing.

## Deploying on Render + MongoDB Atlas

1. Create a MongoDB Atlas cluster and allow access from Render's egress IPs (or `0.0.0.0/0` temporarily while testing).
2. Create a database user and copy the SRV connection string into `MONGODB_URI`.
3. On Render, create a **Web Service** pointing at this repository with:
   - Build command: `npm install`
   - Start command: `npm start`
4. Add all `.env.example` variables as Render environment variables. Set `NODE_ENV=production`, a strong `JWT_SECRET`, `CLIENT_URL` to the deployed frontend URL, and `RESEND_API_KEY`.
5. Run `npm run seed:admin` once against the deployed database (locally with the same `MONGODB_URI`, or via Render Shell) to create the first admin.
6. Verify `GET /api/v1/health`.

Resend requires a verified sending domain or email. Use that address for `EMAIL_FROM`.
