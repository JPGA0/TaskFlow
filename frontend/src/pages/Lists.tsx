import { useAuthStore } from '../store/auth';
import { useLists, useCreateList } from '../hooks/useLists';
import { useState } from 'react';

export default function ListsPage({ boardId }: { boardId: string }) {
  const token = useAuthStore((s) => s.token);
  const { data: lists, isLoading } = useLists(boardId, token);
  const createList = useCreateList(boardId, token);
  const [form, setForm] = useState({ title: '', position: 1 });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createList.mutate({ title: form.title, position: Number(form.position) });
    setForm({ title: '', position: 1 });
  };

  return (
    <div className="mx-auto mt-12 max-w-2xl">
      <h2 className="mb-6 text-2xl font-bold text-white">Listas</h2>
      <form onSubmit={handleSubmit} className="mb-8 space-y-4">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Título de la lista"
          className="w-full rounded border border-white/10 bg-midnight p-2 text-white"
          required
        />
        <input
          name="position"
          type="number"
          value={form.position}
          onChange={handleChange}
          placeholder="Posición"
          className="w-full rounded border border-white/10 bg-midnight p-2 text-white"
          min={1}
          required
        />
        <button type="submit" className="w-full rounded bg-indigo-500 py-2 font-semibold text-white hover:bg-indigo-600">
          Crear lista
        </button>
      </form>
      {isLoading ? (
        <p className="text-slate-300">Cargando listas...</p>
      ) : (
        <ul className="space-y-4">
          {lists?.map((list: any) => (
            <li key={list.id} className="rounded border border-white/10 bg-white/5 p-4 text-white">
              <div className="font-semibold">{list.title}</div>
              <div className="text-sm text-slate-300">Posición: {list.position}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
