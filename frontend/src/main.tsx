import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import BoardsPage from './pages/Boards';
import BoardDetailPage from './pages/BoardDetail';
import Protected from './pages/Protected';
import ConfirmDialog from './components/ConfirmDialog';
import OAuthCallback from './pages/OAuthCallback';

import './index.css'

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/oauth/callback',
    element: <OAuthCallback />,
  },
  {
    path: '/',
    element: (
      <Protected>
        <App />
      </Protected>
    ),
    errorElement: (
      <div className="flex min-h-screen items-center justify-center bg-midnight text-white">
        <div className="space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-slate-400">Ups...</p>
          <h1 className="font-display text-4xl">Algo salió mal</h1>
          <p className="text-slate-400">Actualiza la página o vuelve al inicio.</p>
        </div>
      </div>
    ),
  },
  {
    path: '/boards',
    element: (
      <Protected>
        <BoardsPage />
      </Protected>
    ),
  },
  {
    path: '/boards/:boardId',
    element: (
      <Protected>
        <BoardDetailPage />
      </Protected>
    ),
  },
])

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ConfirmDialog />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
)
