import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import UsersService from '../api/users';
import type { NavigateFunction } from 'react-router';
import { useNavigate } from 'react-router';
import { toast } from '../utils/toast';

type User = { id: number; username: string; role: string };

export default function UsersList() {
  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(20);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const navigate: NavigateFunction = useNavigate();

  const fetch = async () => {
    setLoading(true);
    try {
      const resp = await UsersService.list(page - 1, size, query || undefined, role || undefined);
      setItems(resp.content || []);
      setTotalPages(resp.totalPages || 1);
      setTotalElements(resp.totalElements || 0);
    } catch (e: any) {
      toast.error(e?.message || 'Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [page, query, role]);

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await UsersService.delete(id);
      setItems((prev) => prev.filter((u) => u.id !== id));
      toast.success('Utilisateur supprimé');
    } catch (e: any) {
      toast.error(e?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Utilisateurs</h2>
        <div>
          <button onClick={() => navigate('/gestion/utilisateurs/new')} className="bg-[#2E5AAC] text-white px-4 py-2 rounded">Nouvel utilisateur</button>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="flex gap-3 mb-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Recherche (username)" className="border px-3 py-2 rounded flex-1" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="border px-3 py-2 rounded">
            <option value="">Tous les rôles</option>
            <option value="ROLE_ADMIN">ROLE_ADMIN</option>
            <option value="ROLE_USER">ROLE_USER</option>
          </select>
        </div>

        {loading ? (
          <div>Chargement...</div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-2">ID</th>
                <th>Username</th>
                <th>Role</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.role}</td>
                  <td className="p-2">
                    <div className="flex gap-3">
                      <button onClick={() => navigate(`/gestion/utilisateurs/${u.id}`)} className="text-[#2E5AAC]">Edit</button>
                      <button onClick={() => handleDelete(u.id)} className="text-[#DC143C]">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt-4 flex justify-between items-center">
          <div />
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded">Prev</button>
            <span>Page {page} / {totalPages} ({totalElements})</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded">Next</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
