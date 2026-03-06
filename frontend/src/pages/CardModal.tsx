import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../store/auth';
import { useCardModalStore } from '../store/cardModal';
import { useCard, useUpdateCard } from '../hooks/useCards';
import { X } from 'lucide-react';

const cardSchema = z.object({
  title: z.string().min(1, 'El título es requerido').max(120, 'Máximo 120 caracteres'),
  description: z.string().optional(),
  due_date: z.string().optional(),
});

type CardFormData = z.infer<typeof cardSchema>;

export default function CardModal() {
  const { isOpen, cardId, listId, closeModal } = useCardModalStore();
  const token = useAuthStore((s) => s.token);
  const { data: card, isLoading } = useCard(cardId!, listId!, token);
  const updateCard = useUpdateCard(cardId!, listId!, token);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CardFormData>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      title: '',
      description: '',
      due_date: '',
    },
  });

  // Reset form when card changes
  useEffect(() => {
    if (card) {
      reset({
        title: card.title,
        description: card.description || '',
        due_date: card.due_date ? new Date(card.due_date).toISOString().split('T')[0] : '',
      });
    }
  }, [card, reset]);

  const onSubmit = (data: CardFormData) => {
    updateCard.mutate({
      title: data.title,
      description: data.description || undefined,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined,
    }, {
      onSuccess: () => {
        closeModal();
      },
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-semibold text-white">Detalles de la tarjeta</h2>
          <button
            onClick={closeModal}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-slate-700 rounded"></div>
              <div className="h-32 bg-slate-700 rounded"></div>
              <div className="h-12 bg-slate-700 rounded"></div>
            </div>
          ) : card ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Título
                </label>
                <input
                  {...register('title')}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                  placeholder="Título de la tarjeta"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Descripción
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none resize-none"
                  placeholder="Añade una descripción más detallada..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
                )}
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Fecha de vencimiento
                </label>
                <input
                  {...register('due_date')}
                  type="date"
                  className="px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:border-indigo-500 focus:outline-none"
                />
                {errors.due_date && (
                  <p className="mt-1 text-sm text-red-400">{errors.due_date.message}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={updateCard.isPending}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {updateCard.isPending ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <p className="text-slate-400">Tarjeta no encontrada</p>
          )}
        </div>
      </div>
    </div>
  );
}