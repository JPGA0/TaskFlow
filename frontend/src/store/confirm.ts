import { create } from 'zustand';

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'default' | 'danger';
};

type ConfirmState = {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  tone: 'default' | 'danger';
  resolve: ((value: boolean) => void) | null;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  close: (result: boolean) => void;
};

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  isOpen: false,
  title: 'Confirmar acción',
  message: '',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  tone: 'default',
  resolve: null,
  confirm: (options) => {
    return new Promise<boolean>((resolve) => {
      set({
        isOpen: true,
        title: options.title ?? 'Confirmar acción',
        message: options.message,
        confirmText: options.confirmText ?? 'Confirmar',
        cancelText: options.cancelText ?? 'Cancelar',
        tone: options.tone ?? 'default',
        resolve,
      });
    });
  },
  close: (result) => {
    const { resolve } = get();
    if (resolve) resolve(result);
    set({
      isOpen: false,
      message: '',
      resolve: null,
    });
  },
}));
