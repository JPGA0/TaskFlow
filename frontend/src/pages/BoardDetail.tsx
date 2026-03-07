import { useParams, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { useBoard } from '../hooks/useBoards';
import { useLists, useCreateList, useDeleteList } from '../hooks/useLists';
import { useState, useEffect } from 'react';
import List from './List';
import { DndContext, type DragEndEvent, MouseSensor, useSensor, useSensors, DragOverlay, PointerSensor } from '@dnd-kit/core';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import CardModal from './CardModal';
import BackgroundEffect from '../components/BackgroundEffect';
import { Calendar, X } from 'lucide-react';
import { useConfirmStore } from '../store/confirm';

export default function BoardDetailPage() {
  const { boardId } = useParams();
  const token = useAuthStore((s) => s.token);
  const { data: board, isLoading: boardLoading } = useBoard(boardId!, token);
  const { data: lists, isLoading: listsLoading } = useLists(boardId!, token);
  const createList = useCreateList(boardId!, token);
  const deleteList = useDeleteList(token);
  const confirm = useConfirmStore((s) => s.confirm);
  const [showAddList, setShowAddList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [allCards, setAllCards] = useState<any[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeCard, setActiveCard] = useState<any>(null);
  const [isCopyingListId, setIsCopyingListId] = useState<string | null>(null);
  const [showArchivedLists, setShowArchivedLists] = useState(false);

  const orderedLists = (lists ?? []).slice().sort((a: any, b: any) => a.position - b.position);
  const visibleLists = orderedLists.filter((list: any) => !list.archived);
  const archivedLists = orderedLists.filter((list: any) => list.archived);

  useEffect(() => {
    if (lists && token) {
      const fetchAllCards = async () => {
        const cards: any[] = [];
        for (const list of lists) {
          try {
            const res = await api.get(`/cards/list/${list.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            cards.push(...res.data.map((c: any) => ({ ...c, listId: list.id })));
          } catch (error) {
            console.error(`Error fetching cards for list ${list.id}:`, error);
          }
        }
        setAllCards(cards);
      };
      fetchAllCards();
    }
  }, [lists, token, refreshTrigger]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const queryClient = useQueryClient();

  const updateCardMutation = useMutation({
    mutationFn: async ({ cardId, data }: { cardId: string; data: any }) => {
      if (!token) throw new Error('No token');
      const res = await api.patch(`/cards/${cardId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: (_, variables) => {
      setRefreshTrigger(prev => prev + 1);
      queryClient.invalidateQueries({ queryKey: ['lists', boardId, token] });
      // Invalidate cards for affected lists
      const sourceListId = allCards.find(c => c.id === variables.cardId)?.listId;
      const targetListId = variables.data.list_id || sourceListId;
      if (sourceListId) queryClient.invalidateQueries({ queryKey: ['cards', sourceListId, token] });
      if (targetListId && targetListId !== sourceListId) queryClient.invalidateQueries({ queryKey: ['cards', targetListId, token] });
    },
  });

  const updateListMutation = useMutation({
    mutationFn: async ({ listId, data }: { listId: string; data: any }) => {
      if (!token) throw new Error('No token');
      const res = await api.patch(`/lists/${listId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists', boardId, token] });
    },
  });

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowArchivedLists(false);
    };
    if (showArchivedLists) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showArchivedLists]);

  const handleDragStart = (event: any) => {
    const { active } = event;
    const activeData = active.data.current;
    if (activeData?.type === 'card') {
      const card = allCards.find(c => c.id === activeData.cardId);
      setActiveCard(card);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'list') {
      const activeListId = activeData.listId as string;
      const overListId = overData?.listId as string;
      if (!overListId || activeListId === overListId) return;
      const oldIndex = visibleLists.findIndex((l: any) => l.id === activeListId);
      const newIndex = visibleLists.findIndex((l: any) => l.id === overListId);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      const newOrder = arrayMove(visibleLists, oldIndex, newIndex);
      await Promise.all(
        newOrder.map((list: any, index: number) =>
          updateListMutation.mutateAsync({ listId: list.id, data: { position: index } })
        )
      );
      return;
    }

    if (activeData?.type !== 'card') return;

    const cardId = activeData.cardId as string;
    const sourceListId = activeData.listId as string;

    const activeCard = allCards.find(c => c.id === cardId);
    if (!activeCard) return;

    let targetListId = sourceListId;
    let newPosition = activeCard.position;

    if (overData?.type === 'card') {
      targetListId = overData.listId as string;
      const overCard = allCards.find(c => c.id === overData.cardId);
      if (overCard) newPosition = overCard.position;
    } else if (overData?.type === 'list') {
      targetListId = overData.listId as string;
      const targetCards = allCards.filter(c => c.listId === targetListId);
      newPosition = targetCards.length > 0 ? Math.max(...targetCards.map(c => c.position)) + 1 : 0;
    }

    if (sourceListId === targetListId) {
      // Reordering within the same list
      const listCards = allCards.filter(c => c.listId === sourceListId).sort((a, b) => a.position - b.position);
      const oldIndex = listCards.findIndex(c => c.id === cardId);
      let newIndex = overData?.type === 'card' ? listCards.findIndex(c => c.id === overData.cardId) : listCards.length - 1;

      if (oldIndex === newIndex) return;

      const newCards = arrayMove(listCards, oldIndex, newIndex);

      // Update positions for all cards in the list
      newCards.forEach((card: any, index: number) => {
        if (card.position !== index) {
          updateCardMutation.mutate({
            cardId: card.id,
            data: { position: index },
          });
        }
      });
    } else {
      // Moving to different list - Update positions in both source and target lists
      const sourceCards = allCards.filter(c => c.listId === sourceListId && c.id !== cardId).sort((a, b) => a.position - b.position);
      const targetCards = allCards.filter(c => c.listId === targetListId).sort((a, b) => a.position - b.position);

      // Update positions in source list (close the gap)
      sourceCards.forEach((card: any, index: number) => {
        if (card.position !== index) {
          updateCardMutation.mutate({
            cardId: card.id,
            data: { position: index },
          });
        }
      });

      // Update positions in target list (make space for the new card)
      const updatedTargetCards = [...targetCards];
      updatedTargetCards.splice(newPosition, 0, { id: cardId, position: newPosition });

      updatedTargetCards.forEach((card: any, index: number) => {
        if (card.position !== index) {
          updateCardMutation.mutate({
            cardId: card.id,
            data: { position: index },
          });
        }
      });

      // Move the card to the new list
      updateCardMutation.mutate({
        cardId,
        data: {
          list_id: targetListId,
          position: newPosition,
        },
      });
    }
  };

  const handleAddList = () => {
    if (newListTitle.trim()) {
      const position = lists ? lists.length : 0;
      createList.mutate(
        { title: newListTitle.trim(), position },
        {
          onSuccess: () => {
            setNewListTitle('');
            setShowAddList(false);
          }
        }
      );
    }
  };

  const handleMoveList = async (listId: string, targetIndex: number) => {
    if (!token || !lists) return;
    const currentIndex = visibleLists.findIndex((l: any) => l.id === listId);
    if (currentIndex === -1 || currentIndex === targetIndex) return;
    if (targetIndex < 0 || targetIndex >= visibleLists.length) return;

    const newOrder = arrayMove(visibleLists, currentIndex, targetIndex);
    await Promise.all(
      newOrder.map((list: any, index: number) =>
        updateListMutation.mutateAsync({ listId: list.id, data: { position: index } })
      )
    );
  };

  const handleCopyList = async (listId: string) => {
    if (!token || !lists || !boardId) return;
    const sourceList = lists.find((l: any) => l.id === listId);
    if (!sourceList) return;
    setIsCopyingListId(listId);
    try {
      const cardsRes = await api.get(`/cards/list/${listId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const position = lists.length;
      const newListRes = await api.post('/lists', {
        title: `${sourceList.title} (copia)`,
        position,
        board_id: boardId,
        color: sourceList.color ?? null,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newList = newListRes.data;
      const cards = (cardsRes.data ?? []).slice().sort((a: any, b: any) => a.position - b.position);
      await Promise.all(
        cards.map((card: any, index: number) =>
          api.post('/cards', {
            title: card.title,
            description: card.description,
            position: index,
            due_date: card.due_date,
            cover_color: card.cover_color,
            list_id: newList.id,
          }, {
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );

      queryClient.invalidateQueries({ queryKey: ['lists', boardId, token] });
      queryClient.invalidateQueries({ queryKey: ['cards', newList.id, token] });
    } finally {
      setIsCopyingListId(null);
    }
  };

  const handleCancelAddList = () => {
    setNewListTitle('');
    setShowAddList(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddList();
    } else if (e.key === 'Escape') {
      handleCancelAddList();
    }
  };

  if (boardLoading || listsLoading) {
    return (
      <div className="min-h-screen bg-midnight p-6">
        <div className="animate-pulse">
          <div className="mb-6 h-8 w-48 rounded bg-slate-700"></div>
          <div className="flex gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 w-80 rounded-lg bg-slate-700"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-midnight text-white">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold">Tablero no encontrado</h1>
          <p className="mb-6 text-slate-400">El tablero que buscas no existe o no tienes acceso a él.</p>
          <Link
            to="/boards"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 transition-colors shadow-lg"
          >
            <span>←</span>
            <span>Volver a mis tableros</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-6"
      style={{ background: '#040712' }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/boards"
            className="flex items-center gap-2 rounded-lg bg-white/10 backdrop-blur-sm px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 border border-white/20 hover:border-white/30 shadow-lg"
            title="Volver al dashboard"
          >
            <span className="text-lg">←</span>
            <span className="text-sm font-medium">Mis tableros</span>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">{board.title}</h1>
            {board.description && (
              <p className="text-white/80">{board.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArchivedLists(true)}
            className="rounded-lg bg-white/10 backdrop-blur-sm px-3 py-1 text-sm text-white hover:bg-white/20 transition-all duration-200 border border-white/20 hover:border-white/30"
            title="Ver listas archivadas"
          >
            Listas archivadas {archivedLists.length > 0 ? `(${archivedLists.length})` : ''}
          </button>
          <span className="rounded bg-black/20 px-3 py-1 text-sm text-white">
            {board.is_private ? 'Privado' : 'Público'}
          </span>
        </div>
      </div>

      {/* Lists Container */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <SortableContext items={visibleLists.map((l: any) => `list-${l.id}`)} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {visibleLists.map((list: any, index: number) => (
              <List
                key={list.id}
                id={list.id}
                title={list.title}
                color={list.color}
                boardColor={board?.bg_color}
                listIndex={index}
                listCount={visibleLists.length}
                onMoveList={handleMoveList}
                onCopyList={handleCopyList}
                isCopying={isCopyingListId === list.id}
              />
            ))}

          {/* Add List Button */}
            <div className="flex-shrink-0 w-80">
            {showAddList ? (
              <div className="rounded-lg bg-slate-800/90 backdrop-blur-sm p-4 shadow-lg">
                <input
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Introduzca el título de la lista..."
                  className="mb-3 w-full rounded border border-slate-600 bg-slate-700 p-2 text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddList}
                    disabled={createList.isPending || !newListTitle.trim()}
                    className="rounded bg-indigo-600 px-3 py-1 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createList.isPending ? 'Añadiendo...' : 'Añadir lista'}
                  </button>
                  <button
                    onClick={handleCancelAddList}
                    className="text-slate-400 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddList(true)}
                className="flex h-12 w-full items-center justify-center rounded-lg border-2 border-dashed border-slate-600 text-slate-400 hover:border-slate-500 hover:text-white transition-colors"
              >
                + Añadir una lista
              </button>
            )}
            </div>
          </div>
        </SortableContext>
        <DragOverlay>
          {activeCard ? (
            <div className="rounded-lg border border-white/20 bg-slate-800/90 backdrop-blur-md p-3 shadow-2xl rotate-3 scale-105">
              <div className="font-medium text-white text-sm mb-1">{activeCard.title}</div>
              {activeCard.description && (
                <div className="text-xs text-slate-300 mb-2 line-clamp-2 opacity-90">{activeCard.description}</div>
              )}
              {activeCard.due_date && (
                <div className="text-xs text-amber-300 bg-amber-500/10 rounded px-2 py-1 inline-block">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{new Date(activeCard.due_date).toLocaleDateString()}</span>
                  </span>
                </div>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      {showArchivedLists && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowArchivedLists(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Listas archivadas</h2>
              <button
                onClick={() => setShowArchivedLists(false)}
                className="rounded-lg bg-white/10 px-2 py-1 text-sm text-white hover:bg-white/20"
                aria-label="Cerrar"
              >
                <X size={14} />
              </button>
            </div>

            {archivedLists.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
                No hay listas archivadas en este tablero.
              </div>
            ) : (
              <div className="max-h-[60vh] space-y-3 overflow-auto pr-1">
                {archivedLists.map((list: any) => (
                  <div
                    key={list.id}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{list.title}</div>
                      <div className="text-xs text-slate-400">Archivada</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateListMutation.mutate({ listId: list.id, data: { archived: false } })}
                        className="rounded-lg bg-emerald-600/80 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-600"
                      >
                        Restaurar
                      </button>
                      <button
                        onClick={async () => {
                          const ok = await confirm({
                            title: 'Eliminar lista archivada',
                            message: '¿Eliminar esta lista archivada? Esta acción no se puede deshacer.',
                            confirmText: 'Eliminar',
                            tone: 'danger',
                          });
                          if (ok) deleteList.mutate(list.id);
                        }}
                        className="rounded-lg bg-red-600/80 px-3 py-1 text-xs font-semibold text-white hover:bg-red-600"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <BackgroundEffect type="waves" intensity="low" color={board?.bg_color || '#3b82f6'} />
      <CardModal />
    </div>
  );
}
