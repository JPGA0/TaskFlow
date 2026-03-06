# TaskFlow Backend

API REST desarrollada con FastAPI para el proyecto TaskFlow. Implementa autenticación JWT y operaciones CRUD para tableros, listas y tarjetas.

## Stack
- Python 3.11
- FastAPI
- SQLAlchemy 2.0 (async)
- Alembic
- PostgreSQL 16
- Redis (preparado para sesiones y pub/sub)

## Requisitos
- Python 3.11
- PostgreSQL 16
- Redis

## Variables de entorno
Crea `backend/.env` a partir de `backend/.env.example`.

Variables clave:
- `DATABASE_URL`
- `REDIS_URL`
- `SECRET_KEY`
- `ALGORITHM`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `REFRESH_TOKEN_EXPIRE_DAYS`
- `CORS_ORIGINS`

## Inicio local
```
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## Endpoints
- Base URL: `http://localhost:8000/api/v1`
- Swagger: `http://localhost:8000/docs`

## Comandos comunes
```
pytest -v
alembic revision --autogenerate -m "descripcion"
alembic upgrade head
```

## Estructura
```
backend/
  app/
    api/        Rutas
    core/       Config y seguridad
    db/         Sesiones y base
    models/     Modelos SQLAlchemy
    schemas/    Esquemas Pydantic
    services/   Lógica de negocio
  alembic/      Migraciones
  tests/        Pruebas
```

## Nota
No subir `.env` ni `.venv` al repositorio.
