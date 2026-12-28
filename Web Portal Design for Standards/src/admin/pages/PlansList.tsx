import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import PlansAdminService, { type PlanResponse, type PlanRequest } from '../api/plans';
import { toast } from '../utils/toast';
import { Plus, Pencil, Trash2, X, Infinity, AlertCircle } from 'lucide-react';

const EMPTY_FORM: PlanRequest = {
  nom: '', description: '', prix: 0, dureeMois: 1, nombreConsultations: 50, illimite: false,
};

export default function PlansList() {
  const [plans,     setPlans]     = useState<PlanResponse[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState<PlanResponse | null>(null);
  const [form,      setForm]      = useState<PlanRequest>(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);

  const load = () => {
    setLoading(true);
    setFetchError(null);
    PlansAdminService.list()
      .then(setPlans)
      .catch(e => {
        const msg = e?.response?.data?.message || e?.message || 'Erreur chargement';
        toast.error(msg);
        setFetchError(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit   = (p: PlanResponse) => {
    setEditing(p);
    setForm({ nom: p.nom, description: p.description, prix: p.prix, dureeMois: p.dureeMois, nombreConsultations: p.nombreConsultations, illimite: p.illimite });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Supprimer ce plan ?')) return;
    try {
      await PlansAdminService.delete(id);
      setPlans(ps => ps.filter(p => p.id !== id));
      toast.success('Plan supprimé');
    } catch (e: any) { toast.error(e?.message || 'Erreur suppression'); }
  };

  const handleSave = async () => {
    if (!form.nom.trim()) return;
    setSaving(true);
    try {
      const payload: PlanRequest = {
        ...form,
        nombreConsultations: form.illimite ? null : form.nombreConsultations,
      };
      if (editing) {
        const updated = await PlansAdminService.update(editing.id, payload);
        setPlans(ps => ps.map(p => p.id === editing.id ? updated : p));
        toast.success('Plan mis à jour');
      } else {
        const created = await PlansAdminService.create(payload);
        setPlans(ps => [...ps, created]);
        toast.success('Plan créé');
      }
      setShowModal(false);
    } catch (e: any) { toast.error(e?.message || 'Erreur enregistrement'); }
    finally { setSaving(false); }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Plans d'abonnement</h2>
        <button onClick={openCreate} className="flex items-center gap-2 bg-[#2E5AAC] text-white px-4 py-2 rounded hover:bg-[#1A3A7D] transition-colors">
          <Plus size={16} /> Nouveau plan
        </button>
      </div>

      {fetchError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Endpoint non disponible</p>
            <p className="text-xs mt-0.5">{fetchError}</p>
            <p className="text-xs mt-1 text-red-500">Le backend doit implémenter <code>GET /api/admin/plans</code>.</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-[#666]">Chargement…</div>
      ) : plans.length === 0 && !fetchError ? (
        <div className="text-center py-16 text-[#666]">Aucun plan configuré.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Nom', 'Prix', 'Durée', 'Consultations', 'Illimité', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[#666] font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plans.map(p => (
                <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-[#1A3A7D]">{p.nom}</td>
                  <td className="px-4 py-3">{p.prix.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</td>
                  <td className="px-4 py-3">{p.dureeMois} mois</td>
                  <td className="px-4 py-3">
                    {p.illimite ? <Infinity size={14} className="text-[#2E5AAC]" /> : (p.nombreConsultations ?? '—')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.illimite ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {p.illimite ? 'Oui' : 'Non'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-blue-50 text-[#2E5AAC]"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-[#1A3A7D]">{editing ? 'Modifier le plan' : 'Nouveau plan'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <Field label="Nom *">
                <input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} className={INPUT} placeholder="Starter" />
              </Field>
              <Field label="Description *">
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={`${INPUT} resize-none`} rows={2} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Prix (DH) *">
                  <input type="number" min={0} step={0.01} value={form.prix} onChange={e => setForm(f => ({ ...f, prix: Number(e.target.value) }))} className={INPUT} />
                </Field>
                <Field label="Durée (mois) *">
                  <input type="number" min={1} value={form.dureeMois} onChange={e => setForm(f => ({ ...f, dureeMois: Number(e.target.value) }))} className={INPUT} />
                </Field>
              </div>
              <Field label="">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.illimite} onChange={e => setForm(f => ({ ...f, illimite: e.target.checked }))} className="w-4 h-4 text-[#2E5AAC]" />
                  <span className="text-sm text-[#4A4A4A]">Plan illimité</span>
                </label>
              </Field>
              {!form.illimite && (
                <Field label="Nb consultations *">
                  <input type="number" min={1} value={form.nombreConsultations ?? ''} onChange={e => setForm(f => ({ ...f, nombreConsultations: Number(e.target.value) }))} className={INPUT} />
                </Field>
              )}
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm rounded border border-gray-200 hover:bg-gray-50">Annuler</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm rounded bg-[#2E5AAC] text-white hover:bg-[#1A3A7D] disabled:opacity-60">
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

const INPUT = 'w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      {label && <label className="block text-xs text-[#666] mb-1 font-medium">{label}</label>}
      {children}
    </div>
  );
}
