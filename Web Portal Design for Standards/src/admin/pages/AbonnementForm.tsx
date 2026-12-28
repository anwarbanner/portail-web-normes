import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import DashboardLayout from '../components/DashboardLayout';
import AbonnementsAdminService from '../api/abonnements';
import PlansAdminService, { type PlanResponse } from '../api/plans';
import { NormeControllerService } from '../api/generated';
import type { UserResponse } from '../api/generated';
import { toast } from '../utils/toast';

const STATUT_OPTIONS = ['PENDING', 'ACTIVE', 'EXPIRED', 'CANCELLED'] as const;

export default function AbonnementForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id && id !== 'new';

  const [plans,   setPlans]   = useState<PlanResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving,  setSaving]  = useState(false);

  // Create fields
  const [userId,    setUserId]    = useState('');
  const [planId,    setPlanId]    = useState('');
  const [dateDebut, setDateDebut] = useState('');

  // Edit fields
  const [dateFin,   setDateFin]   = useState('');
  const [statut,    setStatut]    = useState<(typeof STATUT_OPTIONS)[number]>('PENDING');
  const [consultationsRestantes, setConsultationsRestantes] = useState<string>('');
  const [currentAbonnement, setCurrentAbonnement] = useState<any>(null);

  useEffect(() => {
    PlansAdminService.list().then(setPlans).catch(() => {});
    if (isEdit) {
      setLoading(true);
      AbonnementsAdminService.getById(Number(id))
        .then(a => {
          setCurrentAbonnement(a);
          setDateFin(a.dateFin ?? '');
          setStatut(a.statut);
          setConsultationsRestantes(a.consultationsRestantes != null ? String(a.consultationsRestantes) : '');
        })
        .catch(() => toast.error('Impossible de charger l\'abonnement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await AbonnementsAdminService.update(Number(id), {
          dateFin:                dateFin || undefined,
          statut:                 statut,
          consultationsRestantes: consultationsRestantes !== '' ? Number(consultationsRestantes) : null,
        });
        toast.success('Abonnement mis à jour');
      } else {
        if (!userId || !planId || !dateDebut) {
          toast.error('Remplissez tous les champs obligatoires');
          setSaving(false);
          return;
        }
        await AbonnementsAdminService.create({ userId: Number(userId), planId: Number(planId), dateDebut });
        toast.success('Abonnement créé (PENDING)');
      }
      navigate('/gestion/abonnements');
    } catch (e: any) {
      toast.error(e?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLayout><div className="text-[#666]">Chargement…</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{isEdit ? 'Modifier l\'abonnement' : 'Nouvel abonnement'}</h2>
        <button onClick={() => navigate('/gestion/abonnements')} className="text-sm text-[#2E5AAC] hover:underline">← Retour</button>
      </div>

      {isEdit && currentAbonnement && (
        <div className="mb-4 bg-[#E8F0FC] border border-[#2E5AAC]/20 rounded-lg px-4 py-3 text-sm">
          <span className="text-[#666]">Utilisateur :</span> <strong>{currentAbonnement.username}</strong>
          {' · '}
          <span className="text-[#666]">Plan :</span> <strong>{currentAbonnement.planNom}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-lg space-y-5">
        {!isEdit && (
          <>
            <FormField label="ID Utilisateur *">
              <input type="number" min={1} value={userId} onChange={e => setUserId(e.target.value)} required className={INPUT} placeholder="5" />
            </FormField>
            <FormField label="Plan *">
              <select value={planId} onChange={e => setPlanId(e.target.value)} required className={INPUT}>
                <option value="">— Choisir un plan —</option>
                {plans.map(p => <option key={p.id} value={p.id}>{p.nom} ({p.prix} DH)</option>)}
              </select>
            </FormField>
            <FormField label="Date de début *">
              <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} required className={INPUT} />
            </FormField>
            <p className="text-xs text-[#888]">La date de fin est calculée automatiquement par le backend (début + durée du plan). Le statut initial sera PENDING.</p>
          </>
        )}

        {isEdit && (
          <>
            <FormField label="Date de fin">
              <input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} className={INPUT} />
            </FormField>
            <FormField label="Statut">
              <select value={statut} onChange={e => setStatut(e.target.value as any)} className={INPUT}>
                {STATUT_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            {!currentAbonnement?.illimite && (
              <FormField label="Consultations restantes">
                <input type="number" min={0} value={consultationsRestantes} onChange={e => setConsultationsRestantes(e.target.value)} className={INPUT} placeholder="Laisser vide pour ne pas modifier" />
              </FormField>
            )}
          </>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="bg-[#2E5AAC] text-white px-6 py-2.5 rounded hover:bg-[#1A3A7D] disabled:opacity-60 text-sm font-medium">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <button type="button" onClick={() => navigate('/gestion/abonnements')} className="px-4 py-2.5 text-sm rounded border border-gray-200 hover:bg-gray-50">
            Annuler
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

const INPUT = 'w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]';

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-[#666] mb-1 font-medium">{label}</label>
      {children}
    </div>
  );
}
