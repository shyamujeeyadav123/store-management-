# Store Rating Platform

A production-ready full-stack platform where users rate stores. It supports three
roles — **System Admin**, **Normal User**, and **Store Owner** — with JWT auth,
role-based authorization, and a Material UI front end.

---

## Tech Stack

**Backend:** Express.js (ES6 modules), MySQL, Sequelize ORM, JWT, bcryptjs,
express-validator, Helmet, CORS, express-rate-limit, dotenv.

**Frontend:** React + Vite, React Router DOM, Axios, React Hook Form, Material UI.
State is managed with the **React Context API only** (no Redux / Zustand / TanStack Query).

**Deployment:** Docker + Docker Compose (API, React app, MySQL).

---

## Project Structure

```
shyamu/
├── docker-compose.yml
├── .env.example
├── server/                     # Express + Sequelize API
│   ├── config/                 # env, database, schema.sql
│   ├── controllers/            # request handlers
│   ├── middleware/             # auth, role, validate, error
│   ├── models/                 # Sequelize models + associations
│   ├── routes/                 # route definitions
│   ├── services/               # business logic
│   ├── validations/            # express-validator chains
│   ├── utils/                  # helpers (jwt, ApiError, query, ...)
│   ├── seeders/                # seed data + sample admin
│   ├── tests/                  # Jest + Supertest API tests
│   ├── app.js                  # Express app (testable)
│   ├── server.js               # boot + DB connect + sync + seed
│   └── Dockerfile
└── client/                     # React (Vite) app
    ├── src/
    │   ├── api/                # axios client + service functions
    │   ├── components/         # shared UI components
    │   ├── context/            # AuthContext, ToastContext
    │   ├── hooks/              # useDebounce
    │   ├── layouts/            # AuthLayout, DashboardLayout
    │   ├── pages/              # auth / admin / user / owner pages
    │   ├── routes/             # ProtectedRoute, PublicRoute
    │   ├── utils/              # constants, validators
    │   ├── App.jsx             # route table
    │   └── main.jsx            # entry + providers
    ├── nginx.conf
    └── Dockerfile
```

---

## Database Schema

| Table     | Key columns                                                       |
| --------- | ----------------------------------------------------------------- |
| `users`   | id, name, email (unique), password, address, role, timestamps     |
| `stores`  | id, name, email (unique), address, owner_id (unique FK), timestamps |
| `ratings` | id, user_id (FK), store_id (FK), rating (1–5), timestamps          |

**Constraints**

- Email unique on users and stores.
- Rating must be between 1 and 5.
- A user can rate a store only once (unique `user_id + store_id`).
- A store owner is linked to exactly one store (unique `owner_id`).

The canonical SQL lives in [`server/config/schema.sql`](server/config/schema.sql).
Sequelize creates these tables automatically via `sync` on boot.

---

## Validation Rules (enforced on frontend **and** backend)

| Field    | Rule                                                          |
| -------- | ------------------------------------------------------------- |
| Name     | 20–60 characters                                              |
| Address  | Max 400 characters                                            |
| Password | 8–16 chars, ≥1 uppercase letter, ≥1 special character         |
| Email    | Valid email format                                            |

---

## Quick Start with Docker (recommended)

Requirements: Docker + Docker Compose.

```bash
# from the repository root
cp .env.example .env          # optional: adjust secrets
docker compose up --build
```

- Frontend: http://localhost:5173
- API:      http://localhost:5000/api
- MySQL:    localhost:3306

The API waits for MySQL, syncs the schema, and seeds sample data on first run.

---

## Local Development (without Docker)

### 1. MySQL

Create a database (defaults shown):

```sql
CREATE DATABASE store_rating CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd server
cp .env.example .env          # set DB_USER / DB_PASSWORD / JWT_SECRET
npm install
npm run seed                  # optional: load sample data
npm run dev                   # http://localhost:5000
```

### 3. Frontend

```bash
cd client
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                   # http://localhost:5173
```

---

## Sample Accounts (seeded)

| Role         | Email                     | Password    |
| ------------ | ------------------------- | ----------- |
| System Admin | `admin@storerating.com`   | `Admin@123` |
| Store Owner  | `owner1@storerating.com`  | `Owner@123` |
| Store Owner  | `owner2@storerating.com`  | `Owner@123` |
| Normal User  | `user1@storerating.com`   | `User@1234` |
| Normal User  | `user2@storerating.com`   | `User@1234` |

> Registration always creates a `NORMAL_USER`. Admins and owners are created by
> a System Admin (or via the seed).

---

## API Reference

Base URL: `/api`

### Auth
| Method | Endpoint                | Access        |
| ------ | ----------------------- | ------------- |
| POST   | `/auth/register`        | Public        |
| POST   | `/auth/login`           | Public        |
| POST   | `/auth/change-password` | Authenticated |
| GET    | `/auth/me`              | Authenticated |
| POST   | `/auth/logout`          | Authenticated |

### Admin (System Admin only)
| Method | Endpoint              | Notes                                       |
| ------ | --------------------- | ------------------------------------------- |
| GET    | `/admin/dashboard`    | `{ totalUsers, totalStores, totalRatings }` |
| POST   | `/admin/users`        | Create user (any role)                      |
| GET    | `/admin/users`        | Filters: name,email,address,role; sort/page |
| GET    | `/admin/users/:id`    | User details (+ store for owners)           |
| POST   | `/admin/stores`       | Create store (optional ownerId)             |
| GET    | `/admin/stores`       | Filters: name,email,address; sort/page      |
| GET    | `/admin/stores/:id`   | Store details + ratings                     |

### Normal User
| Method | Endpoint        | Notes                                                   |
| ------ | --------------- | ------------------------------------------------------- |
| GET    | `/stores`       | Search by name/address, avg rating + your rating        |
| POST   | `/ratings`      | Submit a rating `{ storeId, rating }`                   |
| PUT    | `/ratings/:id`  | Update your rating `{ rating }`                         |

### Store Owner
| Method | Endpoint           | Notes                                       |
| ------ | ------------------ | ------------------------------------------- |
| GET    | `/owner/dashboard` | `{ averageRating, ratedUsers: [...] }`      |

**Query params for list endpoints:** `page`, `limit`, `sortBy`, `order` (`asc`/`desc`),
plus the per-endpoint filters above.

---

## Testing

Backend API tests use Jest + Supertest against an in-memory SQLite database, so
no MySQL is required to run them:

```bash
cd server
npm test
```

Covers registration/validation, login, JWT-protected routes, role authorization,
and the full rating submit/update/list flow.

---

## Security

- Passwords hashed with **bcrypt** (model hook).
- **JWT** auth via `Authorization: Bearer <token>`.
- Role middleware (`authorize(...roles)`).
- Input validation with **express-validator** (and model validators).
- **Helmet** security headers, **CORS** restricted to the client URL.
- **Rate limiting** on `/api`.

---

## Notes

- State management uses the React Context API exclusively.
- `SEED_ON_START=true` seeds only when the database is empty.
- Set a strong `JWT_SECRET` before deploying.
