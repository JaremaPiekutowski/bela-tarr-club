# Béla Tarr Film Club

Private film club website – Django (backend) + Next.js (frontend).

## Structure

- `club/` – Django project
- `api/` – Django app (models, views, API)
- `frontend/` – Next.js 16, React, TypeScript

## Requirements

- PostgreSQL (local or Railway)
- Python 3.14+, uv
- Node.js, pnpm

## Local development

### Environment variables

Copy `.env.example` to `.env` and adjust values:

```bash
cp .env.example .env
```

Create the database if needed: `createdb bela_tarr`

### Backend

```bash
uv run python manage.py migrate
uv run python manage.py createsuperuser  # optional
uv run python manage.py runserver
```

Backend: http://localhost:8000

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Frontend: http://localhost:3000

### Default password

On first run, SiteSettings is created with password `changeme`. Change it in Django admin: http://localhost:8000/admin/

## Tests

### Backend (pytest)

Set `DATABASE_URL` in `.env` (e.g. `postgresql://localhost/bela_tarr_test`) or override:

```bash
DATABASE_URL=postgresql://localhost/bela_tarr_test uv run pytest api/tests.py -v
```

### Frontend (Vitest)

```bash
cd frontend && pnpm test
```

## Deployment (single Vercel project)

1. **Database (Railway)**: Create PostgreSQL, copy `DATABASE_URL`

2. **Vercel**: Import repository, Root Directory = project root

3. **Environment variables**:
   - `DATABASE_URL` – from Railway
   - `SECRET_KEY`
   - `ALLOWED_HOSTS` – your domain
   - `CORS_ALLOWED_ORIGINS` – frontend URL
   - `FRONTEND_URL` – frontend URL (for admin links)
   - `NEXT_PUBLIC_API_URL` – empty (same origin) or API URL
   - `DEBUG` – `false`

4. **Migrations** (before first deploy): run locally with `DATABASE_URL` from Vercel env, or set it in `.env`
