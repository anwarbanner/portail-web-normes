import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import PaiementsAdminService, {
  type PaiementResponse, type PaiementRequest,
  type MethodePaiement, type StatutPaiement,
} from '../api/paiements';
import { toast } from '../utils/toast';
import { Plus, X, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';

const METHODES: MethodePaiement[] = ['CARTE_BANCAIRE', 'VIREMENT', 'CHEQUE', 'ESPECES', 'PAYPAL'];
const STATUTS:  StatutPaiement[]  = ['EN_ATTENTE', 'COMPLETE', 'ECHOUE', 'REMBOURSE'];

const statutBadge: Record<string, string> = {
  COMPLETE:   'bg-green-100 text-green-800',
  EN_ATTENTE: 'bg-yellow-100 text-yellow-800',
  ECHOUE:     'bg-red-100 text-red-700',
  REMBOURSE:  'bg-gray-100 text-gray-600',
};

const EMPTY: PaiementRequest = {
  abonnementId: 0, montant: 0, methodePaiement: 'VIREMENT',
  referenceTransaction: '', statutPaiement: 'EN_ATTENTE',
};

export default function PaiementsList() {
  const [items,      setItems]      = useState<PaiementResponse[]>([]);
  const [total,      setTotal]      = useState(0);
  const [pages,      setPages]      = useState(0);
  const [page,       setPage]       = useState(0);
  const [loading,    setLoading]    = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState<PaiementRequest>(EMPTY);
  const [saving,    setSaving]    = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const load = (p = page) => {
    setLoading(true);
    setFetchError(null);
    PaiementsAdminService.list({ page: p, size: 20 })
      .then(data => { setItems(data.content ?? []); setTotal(data.totalElements ?? 0); setPages(data.totalPages ?? 0); })
      .catch(e => {
        const msg = e?.response?.data?.message || e?.message || 'Erreur chargement';
        toast.error(msg);
        setFetchError(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.abonnementId || !form.montant || !form.referenceTransaction.trim()) {
      toast.error('Remplissez tous les champs obligatoires');
      return;
    }
    setSaving(true);
    try {
      const created = await PaiementsAdminService.create(form);
      setItems(prev => [created, ...prev]);
      setTotal(t => t + 1);
      setShowModal(false);
      setForm(EMPTY);
      if (created.statutPaiement === 'COMPLETE') {
        setSuccessMsg(`Paiement enregistré. L'abonnement #${form.abonnementId} a été activé automatiquement.`);
        setTimeout(() => setSuccessMsg(null), 6000);
      } else {
        toast.success('Paiement enregistré');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Erreur enregistrement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Paiements</h2>
        <button onClick={() => { setForm(EMPTY); setShowModal(true); }} className="flex items-center gap-2 bg-[#2E5AAC] text-white px-4 py-2 rounded hover:bg-[#1A3A7D]">
          <Plus size={16} /> Enregistrer un paiement
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 mb-4 text-sm">
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      <p className="text-sm text-[#666] mb-3">
        <span className="font-semibold text-[#2E5AAC]">{total}</span> paiement{total !== 1 ? 's' : ''}
      </p>

      {fetchError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Endpoint non disponible</p>
            <p className="text-xs mt-0.5">{fetchError}</p>
            <p className="text-xs mt-1 text-red-500">Le backend doit implémenter <code>GET /api/admin/paiements</code>.</p>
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
                {['Utilisateur', 'Abo #', 'Montant', 'Méthode', 'Référence', 'Statut', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[#666] font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-[#666]">Aucun paiement</td></tr>
              ) : items.map(p => (
                <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-[#1A3A7D]">{p.username}</td>
                  <td className="px-4 py-3 text-[#666]">#{p.abonnementId}</td>
                  <td className="px-4 py-3">{p.montant.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</td>
                  <td className="px-4 py-3 text-[#666]">{p.methodePaiement.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-[#666] font-mono text-xs">{p.referenceTransaction}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutBadge[p.statutPaiement] ?? 'bg-gray-100 text-gray-600'}`}>
                      {p.statutPaiement.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#666] text-xs whitespace-nowrap">
                    {new Date(p.datePaiement).toLocaleDateString('fr-FR')}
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
          <span className="text-sm">Page {page + 1} / {pages}</span>
          <button onClick={() => { const p = page + 1; setPage(p); load(p); }} disabled={page >= pages - 1} className="p-2 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-[#1A3A7D]">Enregistrer un paiement</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <MField label="ID Abonnement *">
                <input type="number" min={1} value={form.abonnementId || ''} onChange={e => setForm(f => ({ ...f, abonnementId: Number(e.target.value) }))} className={INP} placeholder="1" />
              </MField>
              <MField label="Montant (DH) *">
                <input type="number" min={0} step={0.01} value={form.montant || ''} onChange={e => setForm(f => ({ ...f, montant: Number(e.target.value) }))} className={INP} />
              </MField>
              <MField label="Méthode de paiement *">
                <select value={form.methodePaiement} onChange={e => setForm(f => ({ ...f, methodePaiement: e.target.value as MethodePaiement }))} className={INP}>
                  {METHODES.map(m => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
                </select>
              </MField>
              <MField label="Référence transaction *">
                <input type="text" value={form.referenceTransaction} onChange={e => setForm(f => ({ ...f, referenceTransaction: e.target.value }))} className={INP} placeholder="TXN-2026-001" />
              </MField>
              <MField label="Statut paiement *">
                <select value={form.statutPaiement} onChange={e => setForm(f => ({ ...f, statutPaiement: e.target.value as StatutPaiement }))} className={INP}>
                  {STATUTS.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </MField>
              {form.statutPaiement === 'COMPLETE' && (
                <div className="rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-800 flex items-center gap-2">
                  <CheckCircle2 size={13} />
                  Statut COMPLET : l'abonnement sera activé automatiquement.
                </div>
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

const INP = 'w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]';

function MField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-[#666] mb-1 font-medium">{label}</label>
      {children}
    </div>
  );
}
