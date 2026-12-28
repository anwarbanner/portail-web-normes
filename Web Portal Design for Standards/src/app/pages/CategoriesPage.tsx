import { Link } from 'react-router';
import {
  Wrench, Cog, Zap, Cpu,
  ArrowUpRight, ArrowRight,
  FileText, BookOpen, RefreshCw, ShieldCheck,
} from 'lucide-react';

const categories = [
  {
    id: 1,
    icon: Wrench,
    title: 'Industries Métallurgiques',
    shortTitle: 'Métallurgie',
    description:
      'Normes couvrant la métallurgie, la transformation des métaux, les alliages et les procédés de fabrication métallique.',
    domains: ['Aciers & alliages ferreux', 'Métaux non ferreux', 'Traitements thermiques', 'Soudage & assemblage', 'Contrôle qualité'],
    count: '1 250+',
    accent: '#D97706',
    bg: '#FFFBEB',
    border: '#FDE68A',
    gradientFrom: '#92400E',
    gradientTo: '#D97706',
  },
  {
    id: 2,
    icon: Cog,
    title: 'Industries Mécaniques',
    shortTitle: 'Mécanique',
    description:
      'Standards mécaniques couvrant la conception, la fabrication et l\'assemblage des systèmes et équipements industriels.',
    domains: ['Machines-outils', 'Transmission & entraînement', 'Hydraulique & pneumatique', 'Métrologie & tolérances', 'Structures & calculs'],
    count: '850+',
    accent: '#2E5AAC',
    bg: '#EEF4FF',
    border: '#BFDBFE',
    gradientFrom: '#1A3A7D',
    gradientTo: '#2E5AAC',
  },
  {
    id: 3,
    icon: Zap,
    title: 'Industries Électriques',
    shortTitle: 'Électrique',
    description:
      'Normes électriques pour les installations, les équipements haute et basse tension et la sécurité des personnes.',
    domains: ['Installations BT', 'Équipements HT', 'Protection électrique', 'Câbles & conducteurs', 'Appareillage de coupure'],
    count: '620+',
    accent: '#059669',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    gradientFrom: '#064E3B',
    gradientTo: '#059669',
  },
  {
    id: 4,
    icon: Cpu,
    title: 'Industries Électroniques',
    shortTitle: 'Électronique',
    description:
      'Standards électroniques couvrant les composants, circuits intégrés, CEM et équipements de télécommunication.',
    domains: ['Composants passifs & actifs', 'Circuits imprimés', 'Compatibilité CEM', 'Télécommunications', 'Systèmes embarqués'],
    count: '940+',
    accent: '#7C3AED',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    gradientFrom: '#4C1D95',
    gradientTo: '#7C3AED',
  },
];

const highlights = [
  { icon: FileText,  label: '3 660+ normes',        sub: 'disponibles dans la base' },
  { icon: BookOpen,  label: '4 branches',            sub: 'industrielles couvertes' },
  { icon: RefreshCw, label: 'Mises à jour régulières', sub: 'publications officielles' },
  { icon: ShieldCheck, label: 'Normes certifiées',   sub: 'nationales & internationales' },
];

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-24 px-6"
        style={{ background: 'linear-gradient(160deg, #0C2461 0%, #1A3A7D 30%, #2E5AAC 60%, #93C5FD 80%, #EEF5FF 93%, #FFFFFF 100%)' }}
      >
        {/* Blobs */}
        <div className="animate-blob absolute -top-20 -left-20 w-96 h-96 opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #60A5FA, #2E5AAC)', filter: 'blur(70px)' }} />
        <div className="animate-float absolute bottom-0 right-10 w-72 h-72 opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #93C5FD, transparent)', filter: 'blur(60px)' }} />

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />

        <div className="relative container mx-auto max-w-5xl text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-sm text-white/90 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            Catalogue CERIMME — Normes industrielles nationales
          </div>

          <h1 className="animate-fade-up-delay text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5 tracking-tight">
            Catégories de normes
            <br />
            <span style={{
              background: 'linear-gradient(90deg, #BFDBFE 0%, #fff 40%, #93C5FD 70%, #BFDBFE 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              par branche industrielle
            </span>
          </h1>

          <p className="animate-fade-up-delay2 text-white/65 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
            Explorez les normes classées par secteur industriel. Trouvez rapidement les référentiels techniques adaptés à votre domaine d'activité.
          </p>

          {/* Highlights strip */}
          <div className="animate-fade-up-delay3 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {highlights.map((h, i) => {
              const Icon = h.icon;
              return (
                <div key={i} className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl border border-white/15 bg-white/8 backdrop-blur-sm">
                  <Icon size={18} className="text-blue-200" />
                  <span className="text-white font-semibold text-sm">{h.label}</span>
                  <span className="text-white/50 text-xs">{h.sub}</span>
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

      {/* ── Categories grid ── */}
      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-14">
            <span className="inline-block text-[#2E5AAC] text-sm font-bold uppercase tracking-widest mb-3 px-4 py-1.5 bg-[#EEF4FF] rounded-full">
              4 branches industrielles
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A3A7D] mb-3">
              Choisissez votre domaine
            </h2>
            <p className="text-[#666] max-w-xl mx-auto text-base">
              Cliquez sur une catégorie pour explorer toutes les normes associées
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.id}`}
                  className="animate-fade-up group relative flex flex-col rounded-2xl border bg-white hover:shadow-2xl transition-all duration-300 overflow-hidden no-underline"
                  style={{ borderColor: cat.border, animationDelay: `${i * 0.1}s` }}
                >
                  {/* Gradient top bar */}
                  <div className="h-1.5 w-full"
                    style={{ background: `linear-gradient(90deg, ${cat.gradientFrom}, ${cat.gradientTo}, ${cat.accent})` }} />

                  {/* Hover background fill */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: `linear-gradient(160deg, ${cat.bg}80 0%, white 60%)` }} />

                  <div className="relative p-7">
                    {/* Header row */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl transition-transform duration-300 group-hover:scale-110"
                          style={{ background: cat.bg }}>
                          <Icon size={28} style={{ color: cat.accent }} />
                        </div>
                        <div>
                          <h3 className="text-[#1A3A7D] font-bold text-lg leading-tight group-hover:text-[#2E5AAC] transition-colors">
                            {cat.title}
                          </h3>
                          <span className="inline-flex items-center mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ color: cat.accent, background: cat.bg }}>
                            {cat.count} normes
                          </span>
                        </div>
                      </div>
                      <div className="p-2 rounded-xl border transition-all duration-200 group-hover:scale-110"
                        style={{ borderColor: cat.border, background: cat.bg }}>
                        <ArrowUpRight size={16} style={{ color: cat.accent }} />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-[#555] text-sm leading-relaxed mb-5">
                      {cat.description}
                    </p>

                    {/* Domain tags */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      {cat.domains.map(d => (
                        <span key={d} className="text-[11px] px-2.5 py-1 rounded-full font-medium border"
                          style={{ color: cat.accent, borderColor: `${cat.accent}30`, background: cat.bg }}>
                          {d}
                        </span>
                      ))}
                    </div>

                    {/* CTA */}
                    <div className="flex items-center gap-2 text-sm font-semibold transition-all duration-200 group-hover:gap-3"
                      style={{ color: cat.accent }}>
                      Explorer les normes <ArrowRight size={15} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="py-16 px-6 bg-[#F8FBFF] border-t border-[#E8F0FC]">
        <div className="container mx-auto max-w-3xl text-center">
          <h3 className="text-2xl md:text-3xl font-extrabold text-[#1A3A7D] mb-3">
            Vous ne trouvez pas ce que vous cherchez ?
          </h3>
          <p className="text-[#666] mb-7 text-base">
            Utilisez la recherche avancée pour filtrer par référence, ICS ou statut directement dans le catalogue complet.
          </p>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-sm no-underline hover:opacity-90 active:scale-[.97] transition-all shadow-lg"
            style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
          >
            Accéder au catalogue complet <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
