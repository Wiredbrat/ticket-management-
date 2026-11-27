# REST API reference

Base URL:

```text
http://localhost:4000/api/v1
```

For a single Vercel Services deployment, use the same-origin relative base URL `/api/v1`; Vercel forwards `/api/*` to the Express service.

All responses use this envelope:

```json
{
  "success": true,
  "message": "Optional human-readable message",
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "message": "A safe error message",
  "code": "OPTIONAL_CODE",
  "details": []
}
```

---

## Authentication

Authentication is accepted in two ways:

1. **HTTP-only cookie (preferred for the browser):** `token`
2. **Bearer header (Postman, scripts, tests):**
   ```http
   Authorization: Bearer <jwt>
   ```

Public registration always creates a `USER`. The first `ADMIN` is created with `npm run seed:admin` in the backend folder.

### Auth endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a user account |
| `POST` | `/auth/login` | Public | Sign in and receive the auth cookie |
| `POST` | `/auth/logout` | Public | Clear the auth cookie |
| `GET` | `/auth/me` | Authenticated | Return the current user |
| `GET` | `/users/me` | Authenticated | Alternate current-user endpoint |
| `GET` | `/health` | Public | Service health |

`POST /auth/register`

```json
{
  "name": "Demo User",
  "email": "user@example.com",
  "password": "User@123"
}
```

`POST /auth/login`

```json
{
  "email": "user@example.com",
  "password": "User@123"
}
```

Successful auth response:

```json
{
  "success": true,
  "message": "Signed in successfully",
  "data": {
    "user": {
      "id": "6b0870fb63064ea11ca7dac7",
      "name": "Demo User",
      "email": "user@example.com",
      "role": "USER"
    }
  }
}
```

The JWT is set as a cookie named `token`; it is deliberately not included in the JSON body.

---

## Tickets

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/tickets` | Authenticated | Create a ticket |
| `GET` | `/tickets/my-tickets` | Authenticated | List only the caller's tickets |
| `GET` | `/tickets/:ticketId` | Owner or admin | Get one ticket |
| `PATCH` | `/tickets/:ticketId` | Owner, `OPEN` only | Edit title/description/category |
| `DELETE` | `/tickets/:ticketId` | Owner, `OPEN` only | Delete a ticket and its comments/activity |

### Create ticket

`POST /tickets`

```json
{
  "title": "Checkout page returns a blank screen",
  "description": "Clicking checkout after adding an item opens a blank page.",
  "category": "Bug Report",
  "priority": "HIGH"
}
```

Rules:

- `title`: 3–140 characters
- `description`: 10–5000 characters
- `category`: `Technical Issue`, `Account Issue`, `Payment Issue`, `Bug Report`, `Feature Request`, `Other`
- `priority`: optional; `LOW`, `MEDIUM` (default), `HIGH`, `URGENT`
- `status`, `createdBy`, `assignedTo` and ids supplied by the client are ignored

### Edit own ticket

`PATCH /tickets/:ticketId`

```json
{
  "title": "Updated title",
  "description": "Updated description with enough characters."
}
```

Only `title`, `description` and `category` are accepted. Status, priority and assignment cannot be changed by a user.

### List query parameters

Both `/tickets/my-tickets` and `/admin/tickets` accept:

| Parameter | Example | Notes |
| --- | --- | --- |
| `search` | `checkout` | Searches title and description |
| `status` | `OPEN` | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |
| `priority` | `HIGH` | `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| `category` | `Bug Report` | One of the supported categories |
| `assignedTo` | 24-hex id | Admin list only in practice |
| `dateFrom` / `dateTo` | `2026-11-01` | `YYYY-MM-DD` |
| `sortBy` | `createdAt` | `createdAt`, `updatedAt`, `title`, `status`, `priority` |
| `sortOrder` | `desc` | `asc` or `desc` |
| `page` | `1` | Minimum `1` |
| `limit` | `10` | `1`–`100` |

Empty values are treated as omitted, so form-style URLs like `?status=&priority=` are valid.

List response data:

```json
{
  "tickets": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 2,
    "totalPages": 1
  }
}
```

---

## Comments and activity

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/tickets/:ticketId/comments` | Owner or admin | List comments oldest first |
| `POST` | `/tickets/:ticketId/comments` | Owner or admin | Add a comment/response |
| `GET` | `/tickets/:ticketId/activity` | Owner or admin | List activity newest first |

`POST /tickets/:ticketId/comments`

```json
{
  "message": "We reproduced the issue and started a fix."
}
```

`message` must be 1–2000 characters.

Activity actions:

- `TICKET_CREATED`
- `TICKET_UPDATED`
- `STATUS_CHANGED`
- `PRIORITY_CHANGED`
- `TICKET_ASSIGNED`
- `COMMENT_ADDED`
- `TICKET_RESOLVED`

---

## Admin endpoints

All `/admin/*` routes require a valid JWT and `role: ADMIN`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/admin/dashboard` | Aggregated statistics and chart data |
| `GET` | `/admin/tickets` | All tickets with query support |
| `GET` | `/admin/tickets/:ticketId` | Get any ticket |
| `PATCH` | `/admin/tickets/:ticketId/status` | Change status |
| `PATCH` | `/admin/tickets/:ticketId/priority` | Change priority |
| `PATCH` | `/admin/tickets/:ticketId/assign` | Assign or unassign an admin |
| `GET` | `/admin/admins` | List administrators for the assignment dropdown |

Change status:

```json
{ "status": "IN_PROGRESS" }
```

Change priority:

```json
{ "priority": "HIGH" }
```

Assign:

```json
{ "assigneeId": "6b0870fb63064ea11ca7dac7" }
```

Unassign:

```json
{ "assigneeId": null }
```

Assignment accepts only existing users with the `ADMIN` role.

---

## Dashboard endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/dashboard/user` | Authenticated | Current user's counts and recent tickets |
| `GET` | `/admin/dashboard` | Admin | Workspace-wide counts, charts and recent tickets |

---

## Status codes

| Code | Meaning |
| --- | --- |
| `200` | Successful read/update |
| `201` | Created |
| `400` | Validation failed or invalid input |
| `401` | Missing/invalid/expired token |
| `403` | Role or ownership check failed |
| `404` | Resource not found |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

---

## Postman

Import [`postman_collection.json`](./postman_collection.json) into Postman. Set the `baseUrl` collection variable to your deployed API URL. After `Login`, the cookie jar and the collection's token variable are configured automatically for subsequent requests.
