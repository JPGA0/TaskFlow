import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export function useBoards(token: string | null) {
  return useQuery({
    queryKey: ['boards', token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get('/boards', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token,
  });
}

export function useBoard(boardId: string, token: string | null) {
  return useQuery({
    queryKey: ['board', boardId, token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get(`/boards/${boardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token && !!boardId,
  });
}

export function useCreateBoard(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string; description?: string; bg_color?: string; is_private?: boolean }) => {
      if (!token) throw new Error('No token');
      const res = await api.post('/boards', data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards', token] });
    },
  });
}

export function useUpdateBoard(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ boardId, data }: { boardId: string; data: { title?: string; description?: string; bg_color?: string; is_private?: boolean } }) => {
      if (!token) throw new Error('No token');
      const res = await api.put(`/boards/${boardId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards', token] });
    },
  });
}

export function useDeleteBoard(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (boardId: string) => {
      if (!token) throw new Error('No token');
      const res = await api.delete(`/boards/${boardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards', token] });
    },
  });
}
