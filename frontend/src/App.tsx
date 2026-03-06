
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { useBoards } from './hooks/useBoards';
import { ClipboardList, Rocket, Users, BarChart3 } from 'lucide-react';

export default function App() {
  const user = useAuthStore((s: any) => s.user);
  const token = useAuthStore((s: any) => s.token);
  const logout = useAuthStore((s: any) => s.logout);
  const navigate = useNavigate();

  const { data: boards, isLoading } = useBoards(token);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const recentBoards = boards?.slice(0, 6) || [];

  return (
    <div className="min-h-screen bg-midnight p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">¡Hola, {user?.name || 'Usuario'}!</h1>
            <p className="mt-1 text-slate-400">¿Qué vamos a organizar hoy?</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/boards"
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Ver todos los tableros
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Recent Boards */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Tus tableros recientes</h2>
            <Link to="/boards" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Ver todos →
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-video animate-pulse rounded-lg bg-slate-700"></div>
              ))}
            </div>
          ) : recentBoards.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentBoards.map((board: any) => (
                <Link
                  key={board.id}
                  to={`/boards/${board.id}`}
                  className="group relative aspect-video overflow-hidden rounded-lg shadow-lg transition-transform hover:scale-105"
                  style={{ backgroundColor: board.bg_color ? `${board.bg_color}40` : '#040712' }}
                >
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-semibold text-white">{board.title}</h3>
                    {board.description && (
                      <p className="mt-1 text-sm text-white/80 line-clamp-2">{board.description}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border-2 border-dashed border-slate-600 p-8 text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white">
                <ClipboardList size={22} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">No tienes tableros aún</h3>
              <p className="mb-4 text-slate-400">Crea tu primer tablero para empezar a organizar tus tareas</p>
              <Link
                to="/boards"
                className="inline-block rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                Crear tablero
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg bg-slate-800 p-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
              <Rocket size={18} />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-white">Crear tablero</h3>
            <p className="mb-4 text-slate-400">Organiza tus proyectos en tableros visuales</p>
            <Link
              to="/boards"
              className="text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Empezar →
            </Link>
          </div>

          <div className="rounded-lg bg-slate-800 p-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
              <Users size={18} />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-white">Colaborar</h3>
            <p className="mb-4 text-slate-400">Invita a tu equipo a trabajar juntos</p>
            <span className="text-slate-500">Próximamente</span>
          </div>

          <div className="rounded-lg bg-slate-800 p-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
              <BarChart3 size={18} />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-white">Analizar</h3>
            <p className="mb-4 text-slate-400">Visualiza el progreso de tus proyectos</p>
            <span className="text-slate-500">Próximamente</span>
          </div>
        </div>
      </div>
    </div>
  );
}
