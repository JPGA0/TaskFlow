# TaskFlow

TaskFlow es una aplicación tipo Trello construida como proyecto full stack para portafolio. El enfoque es demostrar buena arquitectura, UX limpia y prácticas sólidas de desarrollo.

## Demo
- URL en producción: <ADD_DEPLOY_URL>

## Funcionalidades
- Autenticación con JWT y Google OAuth
- CRUD de tableros y listas
- CRUD de tarjetas con drag and drop
- Archivado y restauración de listas por tablero
- Interfaz responsive

## Stack
- Frontend: React 19, Vite 8, TypeScript, Tailwind CSS, React Query, Zustand, dnd‑kit, lucide‑react
- Backend: FastAPI, SQLAlchemy 2 (async), Alembic, PostgreSQL, Redis

## Estructura del repositorio
```
frontend/    Cliente React
backend/     API FastAPI
```

## Inicio rápido (local)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

## Variables de entorno
- Backend: ver `backend/.env.example`
- Frontend: ver `frontend/.env.local.example`

## Tests
```bash
# backend
cd backend
pytest -v

# frontend
cd frontend
npm run lint
```

## Calidad de código
Este repositorio usa linting y formateo automático.

```
# instalar hooks
pip install -r backend/requirements-dev.txt
pre-commit install

# ejecutar manualmente
pre-commit run --all-files
```

## Licencia
Código fuente privado. Todos los derechos reservados.
