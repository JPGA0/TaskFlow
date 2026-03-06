import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export function useLists(boardId: string, token: string | null) {
  return useQuery({
    queryKey: ['lists', boardId, token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get(`/lists/board/${boardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token && !!boardId,
  });
}

export function useCreateList(boardId: string, token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string; position: number; archived?: boolean }) => {
      if (!token) throw new Error('No token');
      const res = await api.post('/lists', { ...data, board_id: boardId }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists', boardId, token] });
    },
  });
}

export function useUpdateList(listId: string, token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<{ title: string; position: number; archived: boolean; color: string | null }>) => {
      if (!token) throw new Error('No token');
      const res = await api.patch(`/lists/${listId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      // Invalidar todas las consultas de listas para refrescar
      queryClient.invalidateQueries({ queryKey: ['lists'] });
    },
  });
}

export function useDeleteList(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (listId: string) => {
      if (!token) throw new Error('No token');
      await api.delete(`/lists/${listId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      // Invalidar todas las consultas de listas para refrescar
      queryClient.invalidateQueries({ queryKey: ['lists'] });
    },
  });
}
