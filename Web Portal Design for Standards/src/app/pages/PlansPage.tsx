import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  CheckCircle2, Infinity as InfinityIcon, Loader2, AlertCircle,
  Mail, Star, ShieldCheck, Zap, BookOpen, Clock, ArrowRight,
} from 'lucide-react';
import { fetchPublicPlans, type PlanPublic } from '../api/abonnements';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Normes certifiées', sub: 'Qualité garantie' },
  { icon: Zap,         label: 'Accès instantané',  sub: 'Téléchargement immédiat' },
  { icon: BookOpen,    label: '3 660+ normes',      sub: 'Base complète' },
  { icon: Clock,       label: 'Support inclus',     sub: 'Équipe disponible' },
];

export default function PlansPage() {
  const [plans,   setPlans]   = useState<PlanPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    fetchPublicPlans()
      .then(setPlans)
      .catch(() => setError('Impossible de charger les plans. Veuillez réessayer.'))
      .finally(() => setLoading(false));
  }, []);

  const gridCols =
    plans.length === 1 ? 'max-w-sm mx-auto' :
    plans.length === 2 ? 'grid md:grid-cols-2 max-w-2xl mx-auto' :
    'grid md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-24 px-6"
        style={{ background: 'linear-gradient(160deg, #0C2461 0%, #1A3A7D 30%, #2E5AAC 60%, #93C5FD 80%, #EEF5FF 93%, #FFFFFF 100%)' }}
      >
        <div className="animate-blob absolute -top-20 -left-20 w-80 h-80 opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #60A5FA, #2E5AAC)', filter: 'blur(70px)' }} />
        <div className="animate-float absolute -bottom-10 right-10 w-72 h-72 opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #93C5FD, transparent)', filter: 'blur(60px)' }} />
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />

        <div className="relative container mx-auto max-w-4xl text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border border-yellow-300/30 bg-yellow-400/10 text-yellow-200 text-sm font-semibold">
            <Star size={13} className="fill-yellow-300 text-yellow-300" />
            Abonnements CERIMME — Accès professionnel
          </div>

          <h1 className="animate-fade-up-delay text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5 tracking-tight">
            Des offres adaptées
            <br />
            <span style={{
              background: 'linear-gradient(90deg, #BFDBFE 0%, #fff 40%, #93C5FD 70%, #BFDBFE 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              à votre activité
            </span>
          </h1>

          <p className="animate-fade-up-delay2 text-white/60 text-lg max-w-xl mx-auto mb-12 leading-relaxed">
            Accédez aux normes industrielles dont vous avez besoin. Choisissez l'offre qui correspond à votre volume d'utilisation.
          </p>

          {/* Trust strip */}
          <div className="animate-fade-up-delay3 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {TRUST_ITEMS.map((t, i) => {
              const Icon = t.icon;
              return (
                <div key={i} className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl border border-white/15 bg-white/8 backdrop-blur-sm">
                  <Icon size={18} className="text-blue-200" />
                  <span className="text-white font-semibold text-sm">{t.label}</span>
                  <span className="text-white/50 text-xs">{t.sub}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 inset-x-0 pointer-events-none">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-12 md:h-16" fill="white">
            <path d="M0,30 C480,60 960,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </div>

      {/* ── Plans ── */}
      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-5xl">

          {loading && (
            <div className="flex justify-center py-20">
              <Loader2 size={40} className="animate-spin text-[#2E5AAC]" />
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-8 max-w-xl mx-auto">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {!loading && !error && (
            <div className={`gap-6 ${gridCols}`}>
              {plans.map((plan, i) => (
                <PlanCard key={plan.id} plan={plan} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Activation note ── */}
      {!loading && plans.length > 0 && (
        <section className="py-16 px-6 bg-[#F8FBFF] border-t border-[#E8F0FC]">
          <div className="container mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-[#EEF4FF] text-[#2E5AAC] text-xs font-bold uppercase tracking-wide">
              <ShieldCheck size={13} /> Activation manuelle sécurisée
            </div>
            <h3 className="text-2xl font-extrabold text-[#1A3A7D] mb-3">Comment ça marche ?</h3>
            <p className="text-[#666] text-sm mb-8 max-w-xl mx-auto leading-relaxed">
              Les abonnements sont activés manuellement par notre équipe après confirmation du paiement. Contactez-nous pour démarrer votre abonnement ou obtenir un devis personnalisé.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="mailto:contact@cerimme.ma"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-sm no-underline hover:opacity-90 active:scale-[.97] transition-all shadow-lg"
                style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
              >
                <Mail size={15} /> Contacter notre équipe
              </a>
              <Link
                to="/catalogue"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-[#2E5AAC] text-sm border border-[#2E5AAC]/25 bg-white hover:bg-[#EEF4FF] no-underline transition-all"
              >
                Explorer le catalogue <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function PlanCard({ plan, index }: { plan: PlanPublic; index: number }) {
  const featured = plan.illimite;

  if (featured) {
    return (
      <div
        className="animate-fade-up relative rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: 'linear-gradient(155deg, #0C2461 0%, #1A3A7D 35%, #2E5AAC 70%, #3B72D0 100%)',
          boxShadow: '0 20px 60px rgba(46,90,172,0.35)',
          animationDelay: `${index * 0.1}s`,
        }}
      >
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />

        {/* Recommended badge */}
        <div className="relative flex justify-center pt-5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-yellow-300/40 bg-yellow-400/15 text-yellow-200 text-xs font-bold">
            <Star size={11} className="fill-yellow-300 text-yellow-300" /> Recommandé
          </span>
        </div>

        <div className="relative p-7 flex-1 flex flex-col">
          <div className="mb-5">
            <h3 className="text-white text-xl font-extrabold mb-1">{plan.nom}</h3>
            <p className="text-white/60 text-sm">{plan.description}</p>
          </div>

          <div className="mb-7 pb-7 border-b border-white/10">
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-white">
                {plan.prix.toLocaleString('fr-FR', { minimumFractionDigits: 0 })}
              </span>
              <span className="text-white/60 text-sm font-medium">DH/mois</span>
            </div>
            <p className="text-white/40 text-xs mt-1">Engagement {plan.dureeMois} mois</p>
          </div>

          <ul className="space-y-3.5 mb-8 flex-1">
            <FeatureRow featured text="Téléchargements illimités" icon={<InfinityIcon size={14} />} />
            <FeatureRow featured text="Accès à l'intégralité du catalogue" />
            <FeatureRow featured text="Téléchargement instantané en PDF" />
            <FeatureRow featured text="Support technique prioritaire" />
            <FeatureRow featured text="Mises à jour en temps réel" />
          </ul>

          <a
            href="mailto:contact@cerimme.ma"
            className="flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-[#1A3A7D] bg-white hover:bg-blue-50 transition-all no-underline"
          >
            <Mail size={14} /> Souscrire maintenant
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className="animate-fade-up group relative bg-white rounded-2xl border border-[#E8F0FC] p-7 flex flex-col hover:shadow-xl hover:border-[#2E5AAC]/30 transition-all duration-300"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Colored top bar */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ background: 'linear-gradient(90deg, #2E5AAC, #6BA3E8)' }} />

      <div className="mb-5">
        <h3 className="text-[#1A3A7D] text-xl font-extrabold mb-1">{plan.nom}</h3>
        <p className="text-[#888] text-sm">{plan.description}</p>
      </div>

      <div className="mb-7 pb-7 border-b border-[#E8F0FC]">
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-extrabold text-[#1A3A7D]">
            {plan.prix.toLocaleString('fr-FR', { minimumFractionDigits: 0 })}
          </span>
          <span className="text-[#888] text-sm font-medium">DH/mois</span>
        </div>
        <p className="text-[#AAA] text-xs mt-1">Engagement {plan.dureeMois} mois</p>
      </div>

      <ul className="space-y-3.5 mb-8 flex-1">
        <FeatureRow text={plan.nombreConsultations ? `${plan.nombreConsultations} téléchargements / mois` : 'Téléchargements inclus'} />
        <FeatureRow text="Accès à l'intégralité du catalogue" />
        <FeatureRow text="Téléchargement instantané en PDF" />
        <FeatureRow text="Support technique inclus" />
      </ul>

      <a
        href="mailto:contact@cerimme.ma"
        className="flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold border-2 border-[#2E5AAC] text-[#2E5AAC] hover:bg-[#EEF4FF] transition-all no-underline"
      >
        <Mail size={14} /> Contacter l'équipe
      </a>
    </div>
  );
}

function FeatureRow({ text, icon, featured }: { text: string; icon?: React.ReactNode; featured?: boolean }) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      <span className={`shrink-0 ${featured ? 'text-green-300' : 'text-green-500'}`}>
        {icon ?? <CheckCircle2 size={15} />}
      </span>
      <span className={featured ? 'text-white/85' : 'text-[#555]'}>{text}</span>
    </li>
  );
}
