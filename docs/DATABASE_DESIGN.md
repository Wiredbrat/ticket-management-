# Database design

The API stores data in MongoDB using Mongoose. The model is document-oriented but still relational in intent: tickets, comments and activity logs reference users and tickets by `ObjectId`. The design keeps the hot paths — creating a ticket, listing a user's tickets, loading a ticket timeline — fast with a small set of purpose-built indexes.

## Entity relationship overview

```mermaid
erDiagram
    USER ||--o{ TICKET : "creates"
    USER ||--o{ TICKET : "is assigned to (optional)"
    TICKET ||--o{ COMMENT : "has many"
    USER ||--o{ COMMENT : "authors"
    TICKET ||--o{ ACTIVITY_LOG : "has many"
    USER ||--o{ ACTIVITY_LOG : "performed by"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "hashed, select:false"
        string role "USER | ADMIN"
        Date createdAt
        Date updatedAt
    }
    TICKET {
        ObjectId _id PK
        string title
        string description
        string category
        string priority
        string status
        ObjectId createdBy FK
        ObjectId assignedTo FK "nullable"
        Date resolvedAt "nullable"
        Date createdAt
        Date updatedAt
    }
    COMMENT {
        ObjectId _id PK
        ObjectId ticket FK
        ObjectId author FK
        string message
        Date createdAt
        Date updatedAt
    }
    ACTIVITY_LOG {
        ObjectId _id PK
        ObjectId ticket FK
        ObjectId performedBy FK
        string action
        string description
        mixed metadata
        Date createdAt
        Date updatedAt
    }
```

## Collections

### `users`

| Field | Type | Rules / notes |
| --- | --- | --- |
| `_id` | `ObjectId` | Primary key; exposed to clients as `id` |
| `name` | `String` | Required, trimmed, 2–80 chars |
| `email` | `String` | Required, unique, lowercased, trimmed, email-shaped |
| `password` | `String` | Required, bcrypt hash, `select: false` so it never leaks into responses |
| `role` | `String` | Enum: `USER` or `ADMIN`; defaults to `USER`; indexed |
| `createdAt`, `updatedAt` | `Date` | Automatic Mongoose timestamps |

Indexes: unique `email`, plus `role`.

Design rationale:
- Email uniqueness is enforced in MongoDB, not only in application code, so concurrent registrations cannot create duplicate accounts.
- `password` is excluded from queries by default and removed again in `toJSON`; only `comparePassword` opts into loading it.
- Public registration cannot set `role`. The first admin is created deliberately by `backend/scripts/seedAdmin.js`; later admins are promoted out of band.

### `tickets`

| Field | Type | Rules / notes |
| --- | --- | --- |
| `_id` | `ObjectId` | Primary key |
| `title` | `String` | Required, trimmed, 3–140 chars |
| `description` | `String` | Required, trimmed, 10–5000 chars |
| `category` | `String` | Enum: `Technical Issue`, `Account Issue`, `Payment Issue`, `Bug Report`, `Feature Request`, `Other` |
| `priority` | `String` | Enum: `LOW`, `MEDIUM`, `HIGH`, `URGENT`; defaults to `MEDIUM` |
| `status` | `String` | Enum: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`; defaults to `OPEN` |
| `createdBy` | `ObjectId` | Required ref to `users`; set from the authenticated token |
| `assignedTo` | `ObjectId` | Nullable ref to `users`; must be an admin when set |
| `resolvedAt` | `Date` | Nullable; set when an admin moves a ticket to `RESOLVED` |
| `createdAt`, `updatedAt` | `Date` | Automatic Mongoose timestamps |

`toJSON` converts `_id` to `id` and derives a human-readable `code` such as `TKT-A1B2C3` from the last six hex characters. The code is presentation-only and is not stored, so it cannot drift from the id.

Indexes:

| Index | Purpose |
| --- | --- |
| `priority` | Filter by urgency |
| `status` | Filter by current state |
| `createdBy` | Ownership checks and “my tickets” queries |
| `assignedTo` | Admin workload queries |
| `{ createdBy: 1, createdAt: -1 }` | The default user ticket list sort |
| `{ status: 1, priority: 1, createdAt: -1 }` | Common admin filter + sort combination |
| `{ assignedTo: 1, createdAt: -1 }` | Assigned-ticket lists |
| `{ updatedAt: -1 }` | “Recently active” lists |
| `{ title: 'text', description: 'text' }` | Text search for the search box |

Design rationale:
- Enums live in `src/config/constants/tickets.js` and are shared by Mongoose and Zod, preventing API validation and persistence rules from diverging.
- The client never sends ownership, status, priority or assignment on create; those values are derived server-side to prevent privilege escalation.
- Filters, sorting and pagination are executed in MongoDB so the UI and API clients get identical results.

### `comments`

| Field | Type | Rules / notes |
| --- | --- | --- |
| `_id` | `ObjectId` | Primary key; exposed as `id` |
| `ticket` | `ObjectId` | Required ref to `tickets` |
| `author` | `ObjectId` | Required ref to `users` |
| `message` | `String` | Required, trimmed, 1–2000 chars |
| `createdAt`, `updatedAt` | `Date` | Automatic timestamps |

Indexes: `ticket`, `author`, and the compound `{ ticket: 1, createdAt: 1 }` for chronological timeline reads.

Design rationale:
- Comments are a separate collection rather than an embedded array because conversations can grow independently of the ticket document and are almost always read as a timeline.
- Both the author and the ticket are stored so permission checks (“owner or admin”) can be answered with one small lookup.

### `activitylogs`

| Field | Type | Rules / notes |
| --- | --- | --- |
| `_id` | `ObjectId` | Primary key; exposed as `id` |
| `ticket` | `ObjectId` | Required ref to `tickets` |
| `performedBy` | `ObjectId` | Required ref to `users` |
| `action` | `String` | Required, trimmed, indexed event name |
| `description` | `String` | Required, trimmed, max 1000 chars, human-readable summary |
| `metadata` | `Mixed` | Small before/after payload, defaults to `{}` |
| `createdAt`, `updatedAt` | `Date` | Automatic timestamps |

Indexes: `ticket`, `performedBy`, `action`, `{ ticket: 1, createdAt: -1 }`, and `{ action: 1, createdAt: -1 }`.

Actions recorded: `TICKET_CREATED`, `TICKET_UPDATED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `TICKET_ASSIGNED`, `COMMENT_ADDED`, and `TICKET_RESOLVED`.

Design rationale:
- The log is an append-only audit timeline. It is written in the same service operation that changes the ticket, so a domain event listener can fail without losing the audit record.
- `metadata` is `Mixed` because different actions carry different before/after fields. It is intentionally small; large payloads belong outside the document.
- Indexes support the two read patterns used by the UI: “all activity for this ticket” and “all activity of this type over time”.

## Delete behaviour

MongoDB does not cascade deletes automatically. Ticket deletion is handled explicitly in `ticket.service.js`:

1. Verify ownership and `OPEN` status.
2. `Comment.deleteMany({ ticket })`
3. `ActivityLog.deleteMany({ ticket })`
4. `ticket.deleteOne()`

This keeps orphaned timeline rows from accumulating while avoiding database-level triggers or two-phase cleanup jobs.

## Event and notification flow

```text
Request -> controller -> service -> validate/authorize -> write document
                                      |
                                      +-> write ActivityLog
                                      |
                                      +-> emit domain event -> listener -> optional Resend email
```

Email delivery is deliberately downstream of the persistence write. Missing `RESEND_API_KEY`, unconfigured `EMAIL_FROM`, or a provider error is logged but does not fail the original ticket request.

## Why MongoDB

- Ticket fields are stable and low-cardinality, but the activity `metadata` varies by event; a document model avoids a wide SQL table of mostly-null columns.
- Compound indexes cover the exact list views the app needs without introducing a separate search service.
- `mongodb-memory-server` allows the full API suite to run against the same Mongoose models in CI/local checks without touching production data.
