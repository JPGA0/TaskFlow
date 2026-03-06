import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export function useCard(cardId: string, _listId: string, token: string | null) {
  return useQuery({
    queryKey: ['card', cardId, token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get(`/cards/${cardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token && !!cardId,
  });
}

export function useCreateCard(listId: string, token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string; description?: string; position: number; due_date?: string; cover_color?: string; archived?: boolean }) => {
      if (!token) throw new Error('No token');
      const res = await api.post('/cards', { ...data, list_id: listId }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', listId, token] });
    },
  });
}

export function useUpdateCard(cardId: string, listId: string, token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<{ title: string; description?: string; position: number; due_date?: string; cover_color?: string; archived: boolean }>) => {
      if (!token) throw new Error('No token');
      const res = await api.patch(`/cards/${cardId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', listId, token] });
    },
  });
}

export function useDeleteCard(listId: string, token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cardId: string) => {
      if (!token) throw new Error('No token');
      await api.delete(`/cards/${cardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', listId, token] });
    },
  });
}

export function useCards(listId: string, token: string | null) {
  return useQuery({
    queryKey: ['cards', listId, token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get(`/cards/list/${listId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token && !!listId,
  });
}