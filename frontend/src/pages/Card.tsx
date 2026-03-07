import { useAuthStore } from '../store/auth';
import { useDeleteCard } from '../hooks/useCards';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCardModalStore } from '../store/cardModal';
import { GripVertical, Calendar, X } from 'lucide-react';
import { useConfirmStore } from '../store/confirm';

interface CardProps {
  id: string;
  title: string;
  description?: string;
  position: number;
  due_date?: string;
  listId: string;
}

export default function Card({ id, title, description, position, due_date, listId }: CardProps) {
  const token = useAuthStore((s) => s.token);
  const deleteCard = useDeleteCard(listId, token);
  const { openModal } = useCardModalStore();
  const confirm = useConfirmStore((s) => s.confirm);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `card-${id}`,
    data: {
      type: 'card',
      cardId: id,
      listId: listId,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Eliminar tarjeta',
      message: '¿Estás seguro de que quieres eliminar esta tarjeta?',
      confirmText: 'Eliminar',
      tone: 'danger',
    });
    if (ok) deleteCard.mutate(id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-white/10 bg-slate-800/30 backdrop-blur-md p-3 mb-2 hover:bg-slate-700/40 hover:border-white/20 transition-all duration-200 shadow-lg hover:shadow-xl ${
        isDragging ? 'opacity-60 scale-[0.98] shadow-2xl border-indigo-400/40' : ''
      }`}
    >
      <div className="flex items-start gap-2">
        {/* Drag Handle */}
        <div
          className="flex-shrink-0 mt-1 cursor-grab hover:text-slate-300 text-slate-500 transition-colors"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </div>

        {/* Clickable Card Content */}
        <div className="flex-1 cursor-pointer" onClick={() => openModal(id, listId)}>
          <div className="font-medium text-white text-sm mb-1">{title}</div>
          {description && (
            <div className="text-xs text-slate-300 mb-2 line-clamp-2 opacity-90">{description}</div>
          )}
          {due_date && (
            <div className="text-xs text-amber-300 bg-amber-500/10 rounded px-2 py-1 inline-block">
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} />
                <span>{new Date(due_date).toLocaleDateString()}</span>
              </span>
            </div>
          )}
          <div className="flex justify-end items-center mt-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded px-2 py-1 transition-colors duration-200"
            >
              <X size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
