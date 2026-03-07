import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/auth';
import { useCards, useCreateCard } from '../hooks/useCards';
import { useUpdateList, useDeleteList } from '../hooks/useLists';
import Card from './Card';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDndMonitor } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Palette, Copy, Archive, Trash2, X, ListChecks, RotateCcw, GripVertical } from 'lucide-react';
import { useConfirmStore } from '../store/confirm';

interface ListProps {
  id: string;
  title: string;
  color?: string | null;
  boardColor?: string;
  listIndex?: number;
  listCount?: number;
  onMoveList?: (listId: string, targetIndex: number) => void;
  onCopyList?: (listId: string) => void;
  isCopying?: boolean;
}

export default function List({ id, title, color, boardColor, listIndex, listCount, onMoveList, onCopyList, isCopying }: ListProps) {
  const token = useAuthStore((s) => s.token);
  const { data: cards, isLoading: cardsLoading } = useCards(id, token);
  const createCard = useCreateCard(id, token);
  const updateList = useUpdateList(id, token);
  const deleteList = useDeleteList(token);
  const confirm = useConfirmStore((s) => s.confirm);
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [isHovered, setIsHovered] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useDndMonitor({
    onDragOver(event) {
      const { over } = event;
      if (over?.id === `list-${id}`) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    },
    onDragEnd() {
      setIsHovered(false);
    },
  });

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: `list-${id}`,
    data: {
      type: 'list',
      listId: id,
    },
  });

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `list-${id}`,
    data: {
      type: 'list',
      listId: id,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowMenu(false);
        if (isEditingTitle) {
          handleCancelEditTitle();
        }
      }
    };

    if (showMenu || isEditingTitle) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showMenu, isEditingTitle]);

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      const position = cards ? cards.length : 0;
      createCard.mutate(
        { title: newCardTitle.trim(), position },
        {
          onSuccess: () => {
            setNewCardTitle('');
            setAddingCard(false);
          }
        }
      );
    }
  };

  const handleCancelAddCard = () => {
    setNewCardTitle('');
    setAddingCard(false);
  };

  const handleCardKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    } else if (e.key === 'Escape') {
      handleCancelAddCard();
    }
  };

  const handleRenameList = () => {
    setIsEditingTitle(true);
    setEditTitle(title);
    setShowMenu(false);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle.trim() !== title) {
      updateList.mutate({ title: editTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleCancelEditTitle = () => {
    setEditTitle(title);
    setIsEditingTitle(false);
  };

  const handleTitleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      handleCancelEditTitle();
    }
  };

  const handleArchiveList = () => {
    updateList.mutate({ archived: true });
    setShowMenu(false);
  };

  const handleChangeColor = (nextColor: string) => {
    updateList.mutate({ color: nextColor });
    setShowMenu(false);
  };

  const handleResetColor = () => {
    updateList.mutate({ color: null });
    setShowMenu(false);
  };

  const handleCopyList = () => {
    if (onCopyList) onCopyList(id);
    setShowMenu(false);
  };

  const handleMoveList = () => {
    setShowMenu(false);
  };

  const handleDeleteList = async () => {
    const ok = await confirm({
      title: 'Eliminar lista',
      message: '¿Estás seguro de que quieres eliminar esta lista? Se eliminarán todas las tarjetas dentro de ella.',
      confirmText: 'Eliminar',
      tone: 'danger',
    });
    if (ok) deleteList.mutate(id);
    setShowMenu(false);
  };

  return (
    <div
      ref={(node) => {
        setDroppableRef(node);
        setSortableRef(node);
      }}
      className={`flex-shrink-0 w-80 rounded-xl backdrop-blur-md p-4 shadow-xl border transition-all duration-300 ${
        isHovered 
          ? 'border-indigo-400 shadow-indigo-500/20 scale-105' 
          : 'border-white/10'
      } ${isDragging ? 'opacity-60 scale-[0.98]' : ''}`}
      style={{
        ...style,
        backgroundColor: color ? `${color}40` : boardColor ? `${boardColor}40` : 'rgba(30, 41, 59, 0.8)',
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <button
          className="mr-2 flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          title="Arrastra para reordenar"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
        {isEditingTitle ? (
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleTitleKeyPress}
            onBlur={handleSaveTitle}
            className="flex-1 bg-slate-700/50 backdrop-blur-sm border border-indigo-400 rounded px-2 py-1 text-white text-lg font-semibold focus:outline-none"
            autoFocus
          />
        ) : (
          <h3 className="font-semibold text-white text-lg flex-1">{title}</h3>
        )}
        <div className="relative" ref={menuRef}>
          <input
            ref={colorInputRef}
            type="color"
            value={color ?? boardColor ?? '#1e293b'}
            onChange={(e) => handleChangeColor(e.target.value)}
            className="hidden"
          />
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-slate-400 hover:text-white/80 p-1 rounded hover:bg-white/10 transition-colors duration-200"
          >
            ⋯
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-slate-800/95 backdrop-blur-md rounded-lg border border-white/20 shadow-xl z-10">
              <div className="py-1">
                <button
                  onClick={handleRenameList}
                  className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Pencil size={14} />
                    <span>Renombrar lista</span>
                  </span>
                </button>
                <button
                  onClick={() => colorInputRef.current?.click()}
                  className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Palette size={14} />
                    <span>Cambiar color</span>
                  </span>
                </button>
                <button
                  onClick={handleResetColor}
                  className="w-full text-left px-4 py-2 text-sm text-white/80 hover:bg-white/10 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <RotateCcw size={14} />
                    <span>Restablecer color</span>
                  </span>
                </button>
                <button
                  onClick={handleCopyList}
                  disabled={isCopying}
                  className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-2">
                    <Copy size={14} />
                    <span>{isCopying ? 'Copiando...' : 'Copiar lista'}</span>
                  </span>
                </button>
                <div className="border-t border-white/10 my-1"></div>
                <button
                  onClick={handleArchiveList}
                  className="w-full text-left px-4 py-2 text-sm text-amber-400 hover:bg-amber-500/10 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Archive size={14} />
                    <span>Archivar lista</span>
                  </span>
                </button>
                <button
                  onClick={handleDeleteList}
                  className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Trash2 size={14} />
                    <span>Eliminar lista</span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <SortableContext items={cards?.map((c: any) => `card-${c.id}`) || []} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[50px] transition-all duration-200 ease-out">
          {cardsLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="h-20 rounded-lg bg-slate-700/50"></div>
              <div className="h-16 rounded-lg bg-slate-700/50"></div>
            </div>
          ) : cards && cards.length > 0 ? (
            cards.map((card: any) => (
              <Card
                key={card.id}
                id={card.id}
                title={card.title}
                description={card.description}
                position={card.position}
                due_date={card.due_date}
                listId={id}
              />
            ))
          ) : (
            <div className="rounded-lg bg-slate-700/30 backdrop-blur-sm p-4 text-slate-400 text-sm border border-dashed border-slate-600/50">
              <div className="text-center">
                <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white">
                  <ListChecks size={16} />
                </div>
                <p className="text-xs opacity-75">Esta lista está vacía</p>
                <p className="text-xs opacity-50 mt-1">Haz clic abajo para añadir una tarjeta</p>
              </div>
            </div>
          )}
        </div>
      </SortableContext>

      {/* Add Card Button/Form */}
      {addingCard ? (
        <div className="mt-4 rounded-lg bg-slate-700/40 backdrop-blur-sm p-3 border border-white/10">
          <textarea
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            onKeyDown={handleCardKeyPress}
            placeholder="Introduzca el título de la tarjeta..."
            className="mb-3 w-full rounded-lg border border-white/20 bg-slate-800/50 backdrop-blur-sm p-3 text-white placeholder-slate-400 focus:border-indigo-400 focus:outline-none resize-none text-sm"
            rows={3}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddCard}
              disabled={createCard.isPending || !newCardTitle.trim()}
              className="rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-all duration-200"
            >
              {createCard.isPending ? 'Añadiendo...' : 'Añadir tarjeta'}
            </button>
            <button
              onClick={handleCancelAddCard}
              className="rounded-lg bg-slate-600/80 backdrop-blur-sm px-3 py-2 text-sm font-semibold text-white hover:bg-slate-500/80 shadow-md transition-all duration-200"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAddingCard(true)}
          className="mt-4 w-full rounded-lg py-3 text-left text-slate-400 hover:bg-slate-700/50 hover:text-white transition-all duration-200 border border-dashed border-slate-600/50 hover:border-white/30"
        >
          <span className="flex items-center justify-center gap-2">
            <span className="text-lg">+</span>
            <span>Añadir una tarjeta</span>
          </span>
        </button>
      )}
    </div>
  );
}
