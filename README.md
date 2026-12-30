# PharmaTrack

Medicine Expiry & Reorder Alert system for a local single medical store, built with **React + Vite + Tailwind CSS** and **Django + Django REST Framework + SimpleJWT**.

## Project Structure

- `backend/` — Django REST API (`accounts`, `inventory`, `suppliers`, `returns`, `dashboard`)
- `frontend/` — React + Vite + Tailwind CSS dashboard using the Modern Obsidian theme
- `docs/` — Project documentation

> **Note:** `backend/frontend/` is a leftover starter Vite directory currently tracked in the repository and is not used by the application.

## Backend Setup

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Install dependencies:
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and set your own values (never commit `backend/.env`):

```env
SECRET_KEY=replace-with-a-strong-random-secret-key
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Run checks, migrations, tests, and the development server:

```bash
python manage.py check
python manage.py migrate
python manage.py test
python manage.py runserver
```

## Frontend Setup

```bash
cd frontend
npm install
```

Optionally copy `frontend/.env.example` to `frontend/.env` to customize the API URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Run lint, build, or the development server:

```bash
npm run lint
npm run build
npm run dev
```

## Roles & API Overview

PharmaTrack uses a custom `User` model with `OWNER` and `STAFF` roles. Public signup is disabled; new staff accounts are created by an authenticated `OWNER`.

| Feature | Method | Endpoint | Permission | Notes |
|---|---|---|---|---|
| Obtain JWT pair | `POST` | `/api/auth/token/` | Public | Body: `username`, `password` |
| Refresh access token | `POST` | `/api/auth/token/refresh/` | Refresh token | Body: `refresh` |
| Current user profile | `GET` | `/api/auth/me/` | Authenticated | Returns `id`, `username`, `email`, `role`, `is_active`, `date_joined` |
| Change password | `POST` | `/api/auth/change-password/` | Authenticated | Body: `current_password`, `new_password` |
| Register staff | `POST` | `/api/auth/register/` | `OWNER` only | Body: `username`, `email`, `password` (always creates `STAFF`) |
| List accounts | `GET` | `/api/auth/staff/` | `OWNER` only | Returns safe account fields (never password) |
| Update account | `PATCH` | `/api/auth/staff/<id>/` | `OWNER` only | Updates `email` and/or `is_active` (cannot deactivate `OWNER` or self) |
| Dashboard summary | `GET` | `/api/dashboard/` | Authenticated | Counts + `expiring_batches`, `expired_batch_details`, `low_stock_batches` |
| Medicines | `GET`/`POST`/`PATCH`/`DELETE` | `/api/medicines/` | Read: all auth; Write: `OWNER` | `ProtectedError` returns `400` if batches have return requests |
| Batches | `GET`/`POST`/`PATCH`/`DELETE` | `/api/batches/` | Read: all auth; Write: `OWNER` | Validates non-negative prices and `selling_price >= purchase_price` |
| Suppliers | `GET`/`POST`/`PATCH`/`DELETE` | `/api/suppliers/` | Read: all auth; Write: `OWNER` | `ProtectedError` returns `400` if linked to batches |
| Return requests | `GET`/`POST`/`PATCH`/`DELETE` | `/api/returns/` | Read/Create: `OWNER`/`STAFF`; Update/Delete: `OWNER` | Create forces `PENDING`. Transitions: `PENDING` → `APPROVED`/`REJECTED`, `APPROVED` → `COMPLETED` (deducts stock atomically) |

## Security & Production Notes

- Keep `SECRET_KEY` and environment secrets out of source control. Rotate any secret key previously shared in chat or commit history.
- Set `DEBUG=False`, explicit `ALLOWED_HOSTS`, and explicit `CORS_ALLOWED_ORIGINS` in production.
- Access and refresh JWTs are currently stored in `localStorage` for local development. Because `localStorage` is readable by injected JavaScript (XSS risk), evaluate moving to HttpOnly secure cookies before production deployment.
- Settings tabs for Store Profile, Notifications, and Preferences are intentionally marked as read-only / not yet persisted in the backend.
- PostgreSQL (`psycopg`) is included in `requirements.txt` for production database configuration.
