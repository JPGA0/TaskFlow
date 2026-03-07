import { useAuthStore } from '../store/auth';
import { useBoards, useCreateBoard, useUpdateBoard, useDeleteBoard } from '../hooks/useBoards';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Pencil, Trash2, X } from 'lucide-react';
import { useConfirmStore } from '../store/confirm';

const BOARD_COLORS = [
  { name: 'Azul Mac', value: '#3b82f6' },
  { name: 'Verde Mac', value: '#10b981' },
  { name: 'Morado Mac', value: '#8b5cf6' },
  { name: 'Rosa Mac', value: '#ec4899' },
  { name: 'Naranja Mac', value: '#f97316' },
  { name: 'Rojo Mac', value: '#ef4444' },
  { name: 'Amarillo Mac', value: '#eab308' },
  { name: 'Cian Mac', value: '#06b6d4' },
  { name: 'Índigo Mac', value: '#6366f1' },
  { name: 'Menta Mac', value: '#14b8a6' },
  { name: 'Lavanda Mac', value: '#a855f7' },
  { name: 'Coral Mac', value: '#ff6b6b' },
];

export default function BoardsPage() {
  const token = useAuthStore((s) => s.token);
  const { data: boards, isLoading } = useBoards(token);
  const createBoard = useCreateBoard(token);
  const updateBoard = useUpdateBoard(token);
  const deleteBoard = useDeleteBoard(token);
  const confirm = useConfirmStore((s) => s.confirm);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editingBoard, setEditingBoard] = useState<any>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    bg_color: BOARD_COLORS[0].value,
    is_private: true
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    });
  };

  const handleColorSelect = (color: string) => {
    setForm({ ...form, bg_color: color });
  };

  const handleEdit = (board: any) => {
    setEditingBoard(board);
    setForm({
      title: board.title,
      description: board.description || '',
      bg_color: board.bg_color || BOARD_COLORS[0].value,
      is_private: board.is_private
    });
    setShowModal(true);
  };

  const handleDelete = async (boardId: string) => {
    const ok = await confirm({
      title: 'Eliminar tablero',
      message: '¿Estás seguro de que quieres eliminar este tablero? Esta acción no se puede deshacer.',
      confirmText: 'Eliminar',
      tone: 'danger',
    });
    if (ok) deleteBoard.mutate(boardId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingBoard) {
      updateBoard.mutate({ boardId: editingBoard.id, data: form }, {
        onSuccess: () => {
          setShowModal(false);
          setEditingBoard(null);
          setForm({
            title: '',
            description: '',
            bg_color: BOARD_COLORS[0].value,
            is_private: true
          });
        }
      });
    } else {
      createBoard.mutate(form, {
        onSuccess: () => {
          setShowModal(false);
          setForm({
            title: '',
            description: '',
            bg_color: BOARD_COLORS[0].value,
            is_private: true
          });
        }
      });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showModal) return;
      if (e.key === 'Escape') {
        setShowModal(false);
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && form.title.trim()) {
        handleSubmit(e as any);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showModal, form.title]);

  return (
    <div className="min-h-screen bg-midnight p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-lg bg-white/10 backdrop-blur-sm px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 border border-white/20 hover:border-white/30 shadow-lg"
              title="Volver al inicio"
            >
              <span className="text-lg">←</span>
              <span className="text-sm font-medium">Inicio</span>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Tus tableros</h1>
              <p className="mt-1 text-slate-400">Organiza tus proyectos y tareas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 transition-colors shadow-lg"
            >
              Crear tablero
            </button>
            <button
              onClick={() => {
                useAuthStore.getState().logout();
                navigate('/login');
              }}
              className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
              title="Cerrar sesión"
            >
              Salir
            </button>
          </div>
        </div>

        {/* Boards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-video animate-pulse rounded-lg bg-slate-700"></div>
            ))}
          </div>
        ) : boards && boards.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {boards.map((board: any) => (
              <div
                key={board.id}
                className="group relative aspect-video overflow-hidden rounded-lg shadow-lg transition-transform hover:scale-105"
                style={{ backgroundColor: board.bg_color ? `${board.bg_color}40` : '#040712' }}
              >
                <Link to={`/boards/${board.id}`} className="absolute inset-0">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-semibold text-white">{board.title}</h3>
                    {board.description && (
                      <p className="mt-1 text-sm text-white/80 line-clamp-2">{board.description}</p>
                    )}
                  </div>
                </Link>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(board);
                    }}
                    className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 text-white transition-colors"
                    title="Editar tablero"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(board.id);
                    }}
                    className="p-2 rounded bg-red-600/80 hover:bg-red-500 text-white transition-colors"
                    title="Eliminar tablero"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white">
              <ClipboardList size={28} />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-white">No tienes tableros aún</h3>
            <p className="mb-6 text-slate-400">Crea tu primer tablero para empezar a organizar tus tareas</p>
            <button
              onClick={() => setShowModal(true)}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Crear mi primer tablero
            </button>
          </div>
        )}

        {/* Create Board Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-slate-800/95 backdrop-blur-md border border-slate-700 shadow-2xl transform transition-all duration-300 scale-100 opacity-100">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white">{editingBoard ? 'Editar tablero' : 'Crear nuevo tablero'}</h2>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setEditingBoard(null);
                      setForm({
                        title: '',
                        description: '',
                        bg_color: BOARD_COLORS[0].value,
                        is_private: true
                      });
                    }}
                    className="text-slate-400 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
                    type="button"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Nombre del tablero *
                    </label>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Ej: Proyecto Web, Tareas personales..."
                      className="w-full rounded-lg border border-slate-600 bg-slate-700/50 p-3 text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Descripción <span className="text-slate-500">(opcional)</span>
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Describe brevemente el propósito del tablero..."
                      rows={2}
                      className="w-full rounded-lg border border-slate-600 bg-slate-700/50 p-3 text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Color de fondo
                    </label>

                    {/* Preview del tablero */}
                    <div
                      className="mb-4 p-4 rounded-lg border border-slate-600"
                      style={{ backgroundColor: form.bg_color + '40' }}
                    >
                      <div className="aspect-video rounded bg-midnight/50 flex items-center justify-center">
                        <div className="text-center">
                          <div
                            className="w-8 h-8 rounded-full mx-auto mb-2"
                            style={{ backgroundColor: form.bg_color }}
                          ></div>
                          <p className="text-xs text-slate-400">Vista previa</p>
                        </div>
                      </div>
                    </div>

                    {/* Selector de colores */}
                    <div className="grid grid-cols-6 gap-3">
                      {BOARD_COLORS.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => handleColorSelect(color.value)}
                          className={`group relative aspect-square rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                            form.bg_color === color.value
                              ? 'border-white shadow-lg shadow-white/20 scale-110'
                              : 'border-slate-600 hover:border-slate-400'
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.name}
                        >
                          {form.bg_color === color.value && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-3 h-3 bg-white rounded-full opacity-90"></div>
                            </div>
                          )}
                          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <span className="text-xs text-slate-300 bg-slate-800 px-2 py-1 rounded whitespace-nowrap">
                              {color.name}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30 border border-slate-600">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="is_private"
                        name="is_private"
                        checked={form.is_private}
                        onChange={handleChange}
                        className="mr-3 h-4 w-4 rounded border-slate-600 bg-slate-700 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                      />
                      <div>
                        <label htmlFor="is_private" className="text-sm font-medium text-slate-300 cursor-pointer">
                          Tablero privado
                        </label>
                        <p className="text-xs text-slate-500">Solo tú podrás ver este tablero</p>
                      </div>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${form.is_private ? 'bg-green-500' : 'bg-slate-500'}`}></div>
                  </div>

                  <div className="flex gap-3 pt-6">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 rounded-lg border border-slate-600 py-3 text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-200 font-medium"
                      disabled={createBoard.isPending}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={(createBoard.isPending || updateBoard.isPending) || !form.title.trim()}
                      className="flex-1 rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      {(createBoard.isPending || updateBoard.isPending) ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          {editingBoard ? 'Actualizando...' : 'Creando...'}
                        </div>
                      ) : (
                        editingBoard ? 'Actualizar tablero' : 'Crear tablero'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>{/* ← cierre: w-full max-w-md */}
          </div> /* ← cierre: fixed inset-0 (modal backdrop) */
        )}
      </div>{/* ← cierre: mx-auto max-w-7xl */}
    </div> /* ← cierre: min-h-screen */
  );
}
