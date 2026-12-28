import { Link } from 'react-router';
import { Wrench, Cog, Zap, Cpu, ArrowUpRight } from 'lucide-react';

const categories = [
  {
    id: 1,
    icon: Wrench,
    title: 'Industries Métallurgiques',
    description: 'Aciers, alliages, traitements thermiques et procédés de fabrication métallique.',
    accent: '#D97706',
    bg: '#FFFBEB',
    border: '#FDE68A',
    delay: '0s',
  },
  {
    id: 2,
    icon: Cog,
    title: 'Industries Mécaniques',
    description: 'Machines, transmission, hydraulique, pneumatique et métrologie.',
    accent: '#2E5AAC',
    bg: '#EEF4FF',
    border: '#BFDBFE',
    delay: '0.1s',
  },
  {
    id: 3,
    icon: Zap,
    title: 'Industries Électriques',
    description: 'Installations haute et basse tension, câblage, protection et sécurité.',
    accent: '#059669',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    delay: '0.2s',
  },
  {
    id: 4,
    icon: Cpu,
    title: 'Industries Électroniques',
    description: 'Composants, circuits, CEM, télécommunications et systèmes embarqués.',
    accent: '#7C3AED',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    delay: '0.3s',
  },
];

export default function CategoriesSection() {
  return (
    <section className="bg-[#F8FBFF] py-24">
      {/* Decorative top wave */}
      <div className="pointer-events-none -mt-1 overflow-hidden leading-none">
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-full h-10" fill="#F8FBFF">
          <path d="M0,20 C480,40 960,0 1440,20 L1440,0 L0,0 Z" />
        </svg>
      </div>

      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#2E5AAC] text-sm font-bold uppercase tracking-widest mb-3 px-4 py-1.5 bg-[#EEF4FF] rounded-full">
            Domaines industriels
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A3A7D] mb-4">
            Catégories Principales
          </h2>
          <p className="text-[#666] text-lg max-w-xl mx-auto">
            Explorez les normes classées par branche industrielle
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
          {categories.map(cat => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                to={`/categories/${cat.id}`}
                className="animate-fade-up group relative flex items-start gap-5 p-7 rounded-2xl border bg-white hover:shadow-xl transition-all duration-300 no-underline overflow-hidden"
                style={{
                  borderColor: cat.border,
                  animationDelay: cat.delay,
                }}
              >
                {/* Hover fill */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                  style={{ background: `linear-gradient(135deg, ${cat.bg} 0%, white 100%)` }}
                />

                {/* Left accent bar */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl transition-all duration-300"
                  style={{ background: cat.accent, opacity: 0.4 }}
                />
                <div
                  className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: cat.accent }}
                />

                {/* Icon */}
                <div
                  className="relative shrink-0 p-4 rounded-2xl transition-transform duration-300 group-hover:scale-110"
                  style={{ background: cat.bg }}
                >
                  <Icon size={26} style={{ color: cat.accent }} />
                </div>

                {/* Content */}
                <div className="relative flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3
                      className="text-[#1A3A7D] font-bold text-lg leading-snug group-hover:text-[#2E5AAC] transition-colors"
                    >
                      {cat.title}
                    </h3>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-gray-300 group-hover:text-[#2E5AAC] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all ml-2"
                    />
                  </div>
                  <p className="text-[#666] text-sm leading-relaxed">{cat.description}</p>
                  <span
                    className="inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full transition-colors"
                    style={{ color: cat.accent, background: cat.bg }}
                  >
                    Explorer →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-center mt-10 text-sm text-[#999]">
          <Link to="/catalogue" className="text-[#2E5AAC] hover:underline font-medium">
            Voir toutes les normes du catalogue →
          </Link>
        </p>
      </div>
    </section>
  );
}
