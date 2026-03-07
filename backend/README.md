# TaskFlow Backend

FastAPI backend for TaskFlow (Trello-like). Provides REST APIs, JWT auth, and WebSocket-ready foundations.

## Stack
- Python 3.11
- FastAPI
- SQLAlchemy 2.0 (async)
- PostgreSQL
- Alembic
- Redis (used for sessions / pub-sub when WS is enabled)

## Requirements
- Python 3.11
- PostgreSQL 16
- Redis

## Environment Variables
Create `backend/.env` with at least:

```
DATABASE_URL=postgresql+asyncpg://localhost/taskflow_dev
REDIS_URL=redis://localhost:6379
SECRET_KEY=dev-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
ENVIRONMENT=development
CORS_ORIGINS=http://localhost:5173
GOOGLE_CLIENT_ID=your-google-client-id
CLOUDINARY_URL=cloudinary://key:secret@cloud
```

## Local Setup
```
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## API
- Base URL: `http://localhost:8000/api/v1`
- Docs (Swagger): `http://localhost:8000/docs`

## Common Commands
```
# Run tests
pytest -v

# New migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## Project Structure
```
backend/
  app/
    api/            # Route definitions
    core/           # Settings and security
    db/             # Session and base
    models/         # SQLAlchemy models
    schemas/        # Pydantic schemas
    services/       # Business logic
  alembic/          # Migrations
  tests/            # Pytest suite
```

## Notes
- The repository ignores `.venv`, cache folders, and local env files via `.gitignore`.
- WebSockets and real-time features can be enabled as the project advances.
