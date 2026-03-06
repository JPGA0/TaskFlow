import { create } from 'zustand';

interface CardModalState {
  isOpen: boolean;
  cardId: string | null;
  listId: string | null;
  openModal: (cardId: string, listId: string) => void;
  closeModal: () => void;
}

export const useCardModalStore = create<CardModalState>((set) => ({
  isOpen: false,
  cardId: null,
  listId: null,
  openModal: (cardId, listId) => set({ isOpen: true, cardId, listId }),
  closeModal: () => set({ isOpen: false, cardId: null, listId: null }),
}));