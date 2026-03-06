# TaskFlow Frontend

Cliente React para TaskFlow. Interfaz tipo Trello con drag and drop, diseño consistente y rendimiento optimizado.

## Stack
- React 19 + Vite 8
- TypeScript
- Tailwind CSS
- React Query
- Zustand
- dnd‑kit
- lucide‑react

## Requisitos
- Node.js 20
- npm 10+

## Variables de entorno
Crea `frontend/.env.local` a partir de `frontend/.env.local.example`.

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```

## Inicio local
```
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

App: `http://localhost:5173`

## Scripts
```
npm run dev
npm run build
npm run lint
```

## Estructura
```
frontend/
  src/
    pages/      Vistas
    hooks/      React Query hooks
    store/      Zustand stores
    components/ UI reutilizable
```

## Nota
No subir `node_modules` ni `.env.local` al repositorio.
