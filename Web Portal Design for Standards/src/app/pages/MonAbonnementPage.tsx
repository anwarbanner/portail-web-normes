import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Loader2, AlertCircle, CalendarDays, CheckCircle2, Clock, XCircle, Infinity } from 'lucide-react';
import { fetchMyAbonnement, type AbonnementResponse } from '../api/abonnements';

const statutConfig: Record<
  AbonnementResponse['statut'],
  { label: string; className: string; icon: React.ReactNode }
> = {
  ACTIVE:    { label: 'Actif',                   className: 'bg-green-100 text-green-800 border border-green-200',  icon: <CheckCircle2 size={13} /> },
  PENDING:   { label: 'En attente de paiement',  className: 'bg-yellow-100 text-yellow-800 border border-yellow-200', icon: <Clock size={13} /> },
  EXPIRED:   { label: 'Expiré',                  className: 'bg-red-100 text-red-700 border border-red-200',        icon: <XCircle size={13} /> },
  CANCELLED: { label: 'Annulé',                  className: 'bg-gray-100 text-gray-600 border border-gray-200',     icon: <XCircle size={13} /> },
};

export default function MonAbonnementPage() {
  const [abonnement, setAbonnement] = useState<AbonnementResponse | null | undefined>(undefined);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);

  useEffect(() => {
    fetchMyAbonnement()
      .then(setAbonnement)
      .catch(() => setError('Impossible de charger votre abonnement.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-[#2E5AAC]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <AlertCircle size={40} className="text-red-400" />
        <p className="text-[#4A4A4A]">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8F0FC] to-white py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-[#1A3A7D] text-3xl font-bold mb-8">Mon abonnement</h1>

        {abonnement === null ? (
          <NoAbonnement />
        ) : (
          abonnement && <AbonnementCard a={abonnement} />
        )}

        <div className="text-center mt-8">
          <Link to="/mes-consultations" className="text-sm text-[#2E5AAC] hover:underline">
            Voir l'historique de mes consultations →
          </Link>
        </div>
      </div>
    </div>
  );
}

function NoAbonnement() {
  return (
    <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
      <AlertCircle size={40} className="text-gray-300 mx-auto mb-4" />
      <h2 className="text-[#1A3A7D] text-xl font-semibold mb-2">Aucun abonnement actif</h2>
      <p className="text-[#666666] mb-6 text-sm">
        Vous n'avez pas encore d'abonnement. Découvrez nos offres pour accéder aux normes.
      </p>
      <Link
        to="/plans"
        className="inline-flex items-center gap-2 bg-[#2E5AAC] text-white px-6 py-3 rounded-lg hover:bg-[#1A3A7D] transition-colors text-sm font-semibold"
      >
        Voir nos offres
      </Link>
    </div>
  );
}

function AbonnementCard({ a }: { a: AbonnementResponse }) {
  const cfg         = statutConfig[a.statut] ?? statutConfig.CANCELLED;
  const usedPct     = (!a.illimite && a.nombreConsultations)
    ? Math.round(((a.nombreConsultations - (a.consultationsRestantes ?? 0)) / a.nombreConsultations) * 100)
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0B1B3A] to-[#2E5AAC] text-white px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/60 text-xs uppercase tracking-wide mb-1">Plan</p>
            <h2 className="text-2xl font-bold">{a.planNom}</h2>
          </div>
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.className}`}>
            {cfg.icon} {cfg.label}
          </span>
        </div>
        {a.planDescription && (
          <p className="text-white/70 text-sm mt-2">{a.planDescription}</p>
        )}
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-[#666] text-xs mb-1">
              <CalendarDays size={13} /> Début
            </div>
            <div className="font-semibold text-[#1A3A7D]">{formatDate(a.dateDebut)}</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-[#666] text-xs mb-1">
              <CalendarDays size={13} /> Fin
            </div>
            <div className="font-semibold text-[#1A3A7D]">{formatDate(a.dateFin)}</div>
          </div>
        </div>

        {/* Consultations */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#4A4A4A] font-medium">Consultations</span>
            <span className="text-sm font-semibold text-[#1A3A7D] flex items-center gap-1">
              {a.illimite ? <><Infinity size={14} /> Illimité</> : (
                `${a.consultationsRestantes ?? '—'} restantes sur ${a.nombreConsultations ?? '—'}`
              )}
            </span>
          </div>

          {!a.illimite && a.nombreConsultations != null && (
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2E5AAC] rounded-full transition-all"
                style={{ width: `${Math.min(usedPct, 100)}%` }}
              />
            </div>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-sm text-[#666]">Tarif mensuel</span>
          <span className="text-lg font-bold text-[#2E5AAC]">
            {a.prix.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
          </span>
        </div>
      </div>
    </div>
  );
}

function formatDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}
