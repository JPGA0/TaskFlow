# TaskFlow Frontend

React client for TaskFlow. Focused on a Trello-like UX with drag and drop, clean visual system, and responsive layout.

## Stack
- React (Vite)
- TypeScript
- Tailwind CSS
- React Query
- Zustand
- dnd-kit
- lucide-react

## Requirements
- Node.js 20
- npm 10+

## Environment Variables
Create `frontend/.env.local`:

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```

## Local Setup
```
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173`

## Scripts
```
# Development
npm run dev

# Build
npm run build

# Lint
npm run lint
```

## Structure
```
frontend/
  src/
    pages/          # Route views
    hooks/          # React Query hooks
    store/          # Zustand stores
    components/     # Reusable UI
```

## Notes
- The project uses React Query caching; when debugging, check query keys in hooks.
- Drag and drop uses dnd-kit with separate contexts for lists and cards.
