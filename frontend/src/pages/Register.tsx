import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRegister } from '../hooks/useAuth';
import { useAuthStore } from '../store/auth';
import { Link, useNavigate } from 'react-router-dom';
import * as z from 'zod';

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register, handleSubmit, formState } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const reg = useRegister();
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      const res = await reg.mutateAsync(data) as { tokens: { access_token: string }, user: any };
      setAuth(res.tokens.access_token, res.user);
      navigate('/');
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Error de registro');
    }
  };

  return (
    <div className="mx-auto mt-24 max-w-md rounded-xl border border-white/10 bg-white/5 p-8 shadow-card">
      <h2 className="mb-6 text-2xl font-display text-white">Crear cuenta</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-300">Email</label>
          <input {...register('email')} className="w-full rounded border border-white/10 bg-midnight p-2 text-white" />
          {formState.errors.email && <p className="text-xs text-red-400">{formState.errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-300">Nombre</label>
          <input {...register('name')} className="w-full rounded border border-white/10 bg-midnight p-2 text-white" />
          {formState.errors.name && <p className="text-xs text-red-400">{formState.errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-300">Contraseña</label>
          <input type="password" {...register('password')} className="w-full rounded border border-white/10 bg-midnight p-2 text-white" />
          {formState.errors.password && <p className="text-xs text-red-400">{formState.errors.password.message}</p>}
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <button type="submit" className="w-full rounded bg-indigo-500 py-2 font-semibold text-white hover:bg-indigo-600">
          Registrarse
        </button>
      </form>
      <p className="mt-4 text-center text-slate-400 text-sm">
        ¿Ya tienes cuenta? <Link to="/login" className="text-indigo-400 hover:underline">Inicia sesión</Link>
      </p>
    </div>
  );
}
