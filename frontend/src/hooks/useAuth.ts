
import { useMutation, useQuery } from '@tanstack/react-query';
import api from '../api';

export function useRegister() {
  return useMutation<{ tokens: { access_token: string }, user: any }, Error, { email: string; name: string; password: string }>(
    {
      mutationFn: async (data: { email: string; name: string; password: string }) => {
        const res = await api.post('/auth/register', data);
        return res.data;
      }
    }
  );
}

export function useLogin() {
  return useMutation<{ tokens: { access_token: string }, user: any }, Error, { email: string; password: string }>(
    {
      mutationFn: async (data: { email: string; password: string }) => {
        const res = await api.post('/auth/login', data);
        return res.data;
      }
    }
  );
}

export function useMe(token: string | null) {
  return useQuery({
    queryKey: ['me', token],
    queryFn: async () => {
      if (!token) throw new Error('No token');
      const res = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    enabled: !!token,
  });
}
