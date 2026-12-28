import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import DashboardLayout from '../components/DashboardLayout';
import AbonnementsAdminService, { type AbonnementAdminResponse } from '../api/abonnements';
import { toast } from '../utils/toast';
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2, AlertCircle } from 'lucide-react';

const STATUT_OPTIONS = ['', 'PENDING', 'ACTIVE', 'EXPIRED', 'CANCELLED'] as const;
const statutBadge: Record<string, string> = {
  ACTIVE:    'bg-green-100 text-green-800',
  PENDING:   'bg-yellow-100 text-yellow-800',
  EXPIRED:   'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
};
const statutLabel: Record<string, string> = {
  ACTIVE: 'Actif', PENDING: 'En attente', EXPIRED: 'Expiré', CANCELLED: 'Annulé',
};

export default function AbonnementsList() {
  const navigate = useNavigate();
  const [items,      setItems]      = useState<AbonnementAdminResponse[]>([]);
  const [total,      setTotal]      = useState(0);
  const [pages,      setPages]      = useState(0);
  const [page,       setPage]       = useState(0);
  const [loading,    setLoading]    = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [statut,   setStatut]   = useState('');
  const [username, setUsername] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = (p = page, s = statut, u = username) => {
    setLoading(true);
    setFetchError(null);
    AbonnementsAdminService.list({ page: p, size: 20, statut: s || undefined, username: u || undefined })
      .then(data => { setItems(data.content ?? []); setTotal(data.totalElements ?? 0); setPages(data.totalPages ?? 0); })
      .catch(e => {
        const msg = e?.response?.data?.message || e?.message || 'Erreur chargement';
        toast.error(msg);
        setFetchError(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (val: string) => {
    setUsername(val); setPage(0);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => load(0, statut, val), 300);
  };

  const handleStatut = (val: string) => { setStatut(val); setPage(0); load(0, val, username); };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Annuler cet abonnement ?')) return;
    try {
      await AbonnementsAdminService.delete(id);
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Abonnement annulé');
    } catch (e: any) { toast.error(e?.message || 'Erreur'); }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Abonnements</h2>
        <button onClick={() => navigate('/gestion/abonnements/new')} className="flex items-center gap-2 bg-[#2E5AAC] text-white px-4 py-2 rounded hover:bg-[#1A3A7D]">
          <Plus size={16} /> Nouvel abonnement
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text" placeholder="Rechercher par username…" value={username}
          onChange={e => handleSearch(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC] w-56"
        />
        <select value={statut} onChange={e => handleStatut(e.target.value)} className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]">
          <option value="">Tous les statuts</option>
          {STATUT_OPTIONS.filter(Boolean).map(s => (
            <option key={s} value={s}>{statutLabel[s] ?? s}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-[#666] mb-3">
        <span className="font-semibold text-[#2E5AAC]">{total}</span> abonnement{total !== 1 ? 's' : ''}
      </p>

      {fetchError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Endpoint non disponible</p>
            <p className="text-xs mt-0.5">{fetchError}</p>
            <p className="text-xs mt-1 text-red-500">Le backend doit implémenter <code>GET /api/admin/abonnements</code>.</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-[#666] py-8 text-center">Chargement…</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Utilisateur', 'Plan', 'Début', 'Fin', 'Statut', 'Consultations', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[#666] font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-[#666]">Aucun résultat</td></tr>
              ) : items.map(a => (
                <tr key={a.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-[#1A3A7D]">{a.username}</td>
                  <td className="px-4 py-3">{a.planNom}</td>
                  <td className="px-4 py-3 text-[#666]">{a.dateDebut}</td>
                  <td className="px-4 py-3 text-[#666]">{a.dateFin}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutBadge[a.statut] ?? 'bg-gray-100 text-gray-600'}`}>
                      {statutLabel[a.statut] ?? a.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {a.illimite ? '∞' : (a.consultationsRestantes ?? '—')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/gestion/abonnements/${a.id}`)} className="p-1.5 rounded hover:bg-blue-50 text-[#2E5AAC]"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => { const p = page - 1; setPage(p); load(p); }} disabled={page === 0} className="p-2 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"><ChevronLeft size={16} /></button>
          <span className="text-sm text-[#4A4A4A]">Page {page + 1} / {pages}</span>
          <button onClick={() => { const p = page + 1; setPage(p); load(p); }} disabled={page >= pages - 1} className="p-2 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
      )}
    </DashboardLayout>
  );
}
