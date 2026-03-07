import { X } from 'lucide-react';
import { useConfirmStore } from '../store/confirm';

export default function ConfirmDialog() {
  const { isOpen, title, message, confirmText, cancelText, tone, close } = useConfirmStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl backdrop-blur">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button
            onClick={() => close(false)}
            className="rounded-md p-1 text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-sm text-slate-300">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={() => close(false)}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            {cancelText}
          </button>
          <button
            onClick={() => close(true)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
              tone === 'danger'
                ? 'bg-red-600/90 hover:bg-red-600'
                : 'bg-indigo-600/90 hover:bg-indigo-600'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
