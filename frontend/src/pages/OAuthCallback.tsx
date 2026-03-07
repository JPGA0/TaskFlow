import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api';
import { useAuthStore } from '../store/auth';

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setError('No se recibió token de autenticación.');
      return;
    }

    const loadUser = async () => {
      try {
        const res = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAuth(token, res.data);
        navigate('/');
      } catch {
        setError('No fue posible validar la sesión.');
      }
    };

    loadUser();
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-midnight text-white">
      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
        {!error ? (
          <p className="text-sm text-slate-300">Autenticando con Google...</p>
        ) : (
          <p className="text-sm text-red-400">{error}</p>
        )}
      </div>
    </div>
  );
}
