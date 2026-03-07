# TaskFlow

Clon funcional de Trello construido con **React 19 + Vite 8** en el frontend y **FastAPI 0.115** en el backend. Incluye drag & drop en tiempo real, autenticación con JWT/OAuth y despliegue en VPS Ubuntu.

## Estructura del repositorio

```
Docs/        → Plan y guías del proyecto
frontend/    → Vite + React + Tailwind + Zustand + React Query
backend/     → FastAPI + SQLAlchemy + Alembic + Pytest
```

## Requisitos locales

- macOS con Homebrew
- Node.js 20 (usando `nvm`)
- Python 3.11 (usando `pyenv`)
- PostgreSQL 16 y Redis activos localmente

## Primer inicio rápido

```bash
# Frontend
cd frontend
cp .env.local.example .env.local
npm install
npm run dev

# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

## Scripts útiles

- `npm run lint` – ESLint en el frontend.
- `npm run build` – Build de producción del frontend.
- `pytest` – Suite backend (requiere virtualenv activado).

## Start combinado (opcional)

Ejecuta `./start.sh` desde la raíz para levantar ambos servicios en paralelo una vez configuradas las dependencias.

## Calidad de código
Este repositorio usa linting y formateo automático.

```
# instalar hooks
pip install -r backend/requirements-dev.txt
pre-commit install

# ejecutar manualmente
pre-commit run --all-files
```
