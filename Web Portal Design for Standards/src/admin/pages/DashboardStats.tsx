import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Users, FileText, CheckCircle2, CreditCard,
  ArrowRight, CalendarCheck, Banknote,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import UsersService from '../api/users';
import { NormeControllerService } from '../api/generated';
import LookupsService from '../api/lookups';
import PlansAdminService from '../api/plans';
import AbonnementsAdminService, { type AbonnementAdminResponse } from '../api/abonnements';
import PaiementsAdminService, { type PaiementResponse } from '../api/paiements';

type NormStatut = { code: string; name: string; count: number; color: string };
type DonutSegment = { value: number; color: string; label: string };

const STATUT_PAIEMENT: Record<string, { label: string; bg: string; color: string }> = {
  COMPLETE:   { label: 'Complété',   bg: '#DCFCE7', color: '#15803D' },
  EN_ATTENTE: { label: 'En attente', bg: '#FEF9C3', color: '#CA8A04' },
  ECHOUE:     { label: 'Échoué',     bg: '#FEE2E2', color: '#DC2626' },
  REMBOURSE:  { label: 'Remboursé',  bg: '#EDE9FE', color: '#7C3AED' },
};

const STATUT_ABO: Record<string, { label: string; bg: string; color: string }> = {
  ACTIVE:    { label: 'Actif',      bg: '#DCFCE7', color: '#15803D' },
  PENDING:   { label: 'En attente', bg: '#FEF9C3', color: '#CA8A04' },
  EXPIRED:   { label: 'Expiré',     bg: '#F1F5F9', color: '#64748B' },
  CANCELLED: { label: 'Annulé',     bg: '#FEE2E2', color: '#DC2626' },
};

const NORM_COLORS: Record<string, string> = {
  EN_VIGUEUR: '#22C55E',
  ANNULEE: '#EF4444',
  EN_REVISION: '#F59E0B',
};

const NORM_NAMES: Record<string, string> = {
  EN_VIGUEUR: 'En vigueur',
  ANNULEE: 'Annulée',
  EN_REVISION: 'En révision',
};

export default function DashboardStats() {
  const [loading, setLoading]             = useState(true);
  const [usersCount, setUsersCount]       = useState(0);
  const [adminsCount, setAdminsCount]     = useState(0);
  const [normsTotal, setNormsTotal]       = useState(0);
  const [plansCount, setPlansCount]       = useState(0);
  const [aboStats, setAboStats]           = useState({ active: 0, pending: 0, expired: 0, cancelled: 0 });
  const [normStatuts, setNormStatuts]     = useState<NormStatut[]>([]);
  const [recentPaiements, setRecentPaiements] = useState<PaiementResponse[]>([]);
  const [recentAbos, setRecentAbos]       = useState<AbonnementAdminResponse[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [
          usersR, adminsR, normsR, plansR, statutsR,
          aboActR, aboPenR, aboExpR, aboCanR,
          paiementsR, abosR,
        ] = await Promise.all([
          UsersService.list(0, 1),
          UsersService.list(0, 1, undefined, 'ROLE_ADMIN'),
          NormeControllerService.findAll({ page: 0, size: 1 }),
          PlansAdminService.list(),
          LookupsService.list('STATUT'),
          AbonnementsAdminService.list({ page: 0, size: 1, statut: 'ACTIVE' }),
          AbonnementsAdminService.list({ page: 0, size: 1, statut: 'PENDING' }),
          AbonnementsAdminService.list({ page: 0, size: 1, statut: 'EXPIRED' }),
          AbonnementsAdminService.list({ page: 0, size: 1, statut: 'CANCELLED' }),
          PaiementsAdminService.list({ page: 0, size: 5 }),
          AbonnementsAdminService.list({ page: 0, size: 5 }),
        ]);

        if (!mounted) return;

        setUsersCount((usersR as any).totalElements ?? 0);
        setAdminsCount((adminsR as any).totalElements ?? 0);
        setNormsTotal((normsR as any).totalElements ?? 0);
        setPlansCount(Array.isArray(plansR) ? plansR.length : 0);
        setAboStats({
          active:    (aboActR as any).totalElements ?? 0,
          pending:   (aboPenR as any).totalElements ?? 0,
          expired:   (aboExpR as any).totalElements ?? 0,
          cancelled: (aboCanR as any).totalElements ?? 0,
        });
        setRecentPaiements((paiementsR as any).content ?? []);
        setRecentAbos((abosR as any).content ?? []);

        // Phase 2 — norm counts by statut (parallel)
        const statutList = ((statutsR as any).content ?? []) as { id: number; code: string; name?: string | null }[];
        const normCounts = await Promise.all(
          statutList.map(async (s) => {
            const r = await NormeControllerService.findAll({ page: 0, size: 1 }, undefined, s.id);
            return {
              code: s.code,
              name: NORM_NAMES[s.code] ?? s.name ?? s.code,
              count: (r as any).totalElements ?? 0,
              color: NORM_COLORS[s.code] ?? '#2E5AAC',
            } as NormStatut;
          }),
        );
        if (mounted) setNormStatuts(normCounts.sort((a, b) => b.count - a.count));
      } catch (e) {
        console.error('Dashboard fetch error', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const aboSegments: DonutSegment[] = [
    { value: aboStats.active,    color: '#22C55E', label: 'Actifs' },
    { value: aboStats.pending,   color: '#F59E0B', label: 'En attente' },
    { value: aboStats.expired,   color: '#94A3B8', label: 'Expirés' },
    { value: aboStats.cancelled, color: '#EF4444', label: 'Annulés' },
  ];

  const maxNormCount = Math.max(...normStatuts.map(s => s.count), 1);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-[#2E5AAC] uppercase tracking-widest mb-1">Tableau de bord</p>
          <h1 className="text-2xl font-extrabold text-[#1A3A7D]">Vue d'ensemble</h1>
        </div>
        <span className="text-xs text-[#999] hidden sm:block capitalize">{today}</span>
      </div>

      {/* ── KPI cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {([
          { icon: Users,        label: 'Utilisateurs',       value: usersCount,      color: '#2E5AAC', bg: '#EEF4FF',  to: '/gestion/utilisateurs' },
          { icon: Users,        label: 'Administrateurs',    value: adminsCount,     color: '#7C3AED', bg: '#F5F3FF',  to: '/gestion/utilisateurs' },
          { icon: FileText,     label: 'Normes',             value: normsTotal,      color: '#D97706', bg: '#FFFBEB',  to: '/gestion/normes' },
          { icon: CheckCircle2, label: 'Abonnements actifs', value: aboStats.active, color: '#059669', bg: '#ECFDF5',  to: '/gestion/abonnements' },
          { icon: CreditCard,   label: 'Plans disponibles',  value: plansCount,      color: '#0891B2', bg: '#ECFEFF',  to: '/gestion/plans' },
        ] as const).map((k, i) => {
          const Icon = k.icon;
          return (
            <Link
              key={i}
              to={k.to}
              className="bg-white border border-[#E8F0FC] rounded-2xl p-5 hover:shadow-lg hover:border-[#2E5AAC]/30 transition-all duration-200 no-underline group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-[#888] font-medium leading-tight">{k.label}</span>
                <div className="p-2 rounded-xl group-hover:scale-110 transition-transform" style={{ background: k.bg }}>
                  <Icon size={14} style={{ color: k.color }} />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#1A3A7D]">
                {loading
                  ? <span className="text-[#DDD] text-2xl">—</span>
                  : k.value.toLocaleString('fr-FR')}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs" style={{ color: k.color }}>
                Voir détails <ArrowRight size={10} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">

        {/* Donut — abonnements par statut */}
        <div className="bg-white border border-[#E8F0FC] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#1A3A7D]">Abonnements par statut</h2>
            <Link to="/gestion/abonnements" className="text-xs text-[#2E5AAC] hover:underline flex items-center gap-1">
              Gérer <ArrowRight size={10} />
            </Link>
          </div>
          <div className="flex items-center gap-8">
            <DonutChart segments={aboSegments} size={148} thickness={22} loading={loading} />
            <div className="space-y-3 flex-1">
              {aboSegments.map((s, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="text-sm text-[#555]">{s.label}</span>
                  </div>
                  <span className="font-bold text-[#1A3A7D] text-sm tabular-nums">
                    {loading ? '—' : s.value}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between">
                <span className="text-xs text-[#888]">Total</span>
                <span className="font-extrabold text-[#1A3A7D] text-sm tabular-nums">
                  {loading ? '—' : Object.values(aboStats).reduce((a, b) => a + b, 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bar chart — normes par statut */}
        <div className="bg-white border border-[#E8F0FC] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#1A3A7D]">Normes par statut</h2>
            <Link to="/gestion/normes" className="text-xs text-[#2E5AAC] hover:underline flex items-center gap-1">
              Catalogue <ArrowRight size={10} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-5">
              {[1, 2, 3].map(i => (
                <div key={i}>
                  <div className="h-3.5 w-32 bg-[#F1F5F9] rounded animate-pulse mb-2" />
                  <div className="h-3 bg-[#F1F5F9] rounded-full animate-pulse" style={{ width: `${60 + i * 15}%` }} />
                </div>
              ))}
            </div>
          ) : normStatuts.length === 0 ? (
            <p className="text-[#888] text-sm text-center py-10">Aucune donnée disponible</p>
          ) : (
            <div className="space-y-5">
              {normStatuts.map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                      <span className="text-sm text-[#555]">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-[#1A3A7D] tabular-nums">
                      {item.count.toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(item.count / maxNormCount) * 100}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
                <span className="text-[#888]">Total catalogué</span>
                <span className="font-extrabold text-[#1A3A7D] tabular-nums">{normsTotal.toLocaleString('fr-FR')}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent activity row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recent paiements */}
        <div className="bg-white border border-[#E8F0FC] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#FFFBEB]">
                <Banknote size={14} className="text-[#D97706]" />
              </div>
              <h2 className="text-sm font-bold text-[#1A3A7D]">Derniers paiements</h2>
            </div>
            <Link to="/gestion/paiements" className="text-xs text-[#2E5AAC] hover:underline flex items-center gap-1">
              Voir tout <ArrowRight size={10} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-12 bg-[#F8FBFF] rounded-xl animate-pulse" />)}
            </div>
          ) : recentPaiements.length === 0 ? (
            <div className="text-center py-10">
              <Banknote size={28} className="text-[#DDD] mx-auto mb-2" />
              <p className="text-[#888] text-sm">Aucun paiement enregistré</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentPaiements.map((p) => {
                const s = STATUT_PAIEMENT[p.statutPaiement] ?? { label: p.statutPaiement, bg: '#F1F5F9', color: '#888' };
                return (
                  <div key={p.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#F8FBFF] border border-[#EEF4FF]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A3A7D] truncate">{p.username}</p>
                      <p className="text-[11px] text-[#AAA]">{p.datePaiement}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-[#1A3A7D] tabular-nums">
                        {p.montant.toLocaleString('fr-FR')} DH
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: s.bg, color: s.color }}>
                        {s.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent abonnements */}
        <div className="bg-white border border-[#E8F0FC] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#ECFDF5]">
                <CalendarCheck size={14} className="text-[#059669]" />
              </div>
              <h2 className="text-sm font-bold text-[#1A3A7D]">Derniers abonnements</h2>
            </div>
            <Link to="/gestion/abonnements" className="text-xs text-[#2E5AAC] hover:underline flex items-center gap-1">
              Voir tout <ArrowRight size={10} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-12 bg-[#F8FBFF] rounded-xl animate-pulse" />)}
            </div>
          ) : recentAbos.length === 0 ? (
            <div className="text-center py-10">
              <CalendarCheck size={28} className="text-[#DDD] mx-auto mb-2" />
              <p className="text-[#888] text-sm">Aucun abonnement enregistré</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentAbos.map((a) => {
                const s = STATUT_ABO[a.statut] ?? { label: a.statut, bg: '#F1F5F9', color: '#888' };
                return (
                  <div key={a.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#F8FBFF] border border-[#EEF4FF]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A3A7D] truncate">{a.username}</p>
                      <p className="text-[11px] text-[#AAA]">{a.planNom}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-[#AAA]">{a.dateDebut}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: s.bg, color: s.color }}>
                        {s.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ── SVG Donut Chart ── */
function DonutChart({ segments, size, thickness, loading }: {
  segments: DonutSegment[];
  size: number;
  thickness: number;
  loading: boolean;
}) {
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

  let cumulative = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      {/* Background track */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F1F5F9" strokeWidth={thickness} />

      {!loading && segments.filter(s => s.value > 0).map((seg, i) => {
        const segLen = (seg.value / total) * circumference;
        const dashOffset = circumference - cumulative;
        cumulative += segLen;
        return (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={thickness}
            strokeLinecap="butt"
            strokeDasharray={`${segLen} ${circumference - segLen}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90, ${cx}, ${cy})`}
          />
        );
      })}

      {loading && (
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={thickness}
          strokeLinecap="butt"
          strokeDasharray={`${circumference * 0.3} ${circumference * 0.7}`}
          transform={`rotate(-90, ${cx}, ${cy})`}
          className="animate-pulse"
        />
      )}

      {/* Center label */}
      <text x={cx} y={cy - 5} textAnchor="middle" fontSize="19" fontWeight="800" fill="#1A3A7D">
        {loading ? '—' : total}
      </text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="9" fill="#AAA" fontWeight="500">
        Total
      </text>
    </svg>
  );
}
