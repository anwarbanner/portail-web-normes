import { Link } from 'react-router';
import { ArrowRight, Mail, BookOpen, RefreshCw, FileCheck, TrendingUp, Star } from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'Catalogue complet',
    desc: 'Accès à toutes les normes nationales et internationales en vigueur.',
    color: '#2E5AAC', bg: '#EEF4FF',
  },
  {
    icon: RefreshCw,
    title: 'Mises à jour continues',
    desc: 'Base de données synchronisée avec les dernières publications officielles.',
    color: '#059669', bg: '#ECFDF5',
  },
  {
    icon: FileCheck,
    title: 'PDF téléchargeables',
    desc: 'Téléchargez les documents officiels directement depuis votre abonnement.',
    color: '#7C3AED', bg: '#F5F3FF',
  },
  {
    icon: TrendingUp,
    title: 'Suivi de conformité',
    desc: 'Suivez vos consultations et gérez votre abonnement en toute transparence.',
    color: '#D97706', bg: '#FFFBEB',
  },
];

export default function QuickAccessSection() {
  return (
    <>
      {/* Features */}
      <section className="bg-[#F8FBFF] py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <span className="inline-block text-[#2E5AAC] text-sm font-bold uppercase tracking-widest mb-3 px-4 py-1.5 bg-[#EEF4FF] rounded-full">
              Fonctionnalités
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A3A7D] mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-[#666] text-lg max-w-xl mx-auto">
              Une plateforme pensée pour les professionnels de l'industrie
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="animate-fade-up group p-6 rounded-2xl border border-gray-100 bg-white hover:shadow-xl hover:border-blue-100 transition-all duration-300"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div
                    className="mb-4 p-3.5 rounded-xl w-fit transition-transform duration-300 group-hover:scale-110"
                    style={{ background: f.bg }}
                  >
                    <Icon size={20} style={{ color: f.color }} />
                  </div>
                  <h3 className="text-[#1A3A7D] font-bold mb-2 text-sm">{f.title}</h3>
                  <p className="text-[#888] text-xs leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative overflow-hidden py-28"
        style={{
          background: 'linear-gradient(160deg, #0C2461 0%, #1A3A7D 35%, #2E5AAC 65%, #6BA3E8 85%, #C8DEFF 100%)',
        }}
      >
        {/* Animated blobs */}
        <div
          className="animate-float absolute -top-24 -right-24 w-80 h-80 opacity-15 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #60A5FA, transparent)', filter: 'blur(60px)' }}
        />
        <div
          className="animate-float-reverse absolute -bottom-20 -left-16 w-64 h-64 opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #93C5FD, transparent)', filter: 'blur(50px)' }}
        />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border border-yellow-300/30 bg-yellow-400/10 text-yellow-300 text-xs font-bold">
              <Star size={12} className="fill-yellow-300" /> Accès illimité avec abonnement Pro
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-5 leading-tight">
              Prêt à accéder à toutes les normes ?
            </h2>
            <p className="text-white/65 text-lg mb-10 leading-relaxed max-w-2xl mx-auto">
              Rejoignez les professionnels qui font confiance à CERIMME pour leur veille normative.
              Abonnez-vous dès aujourd'hui ou contactez notre équipe.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/plans"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-[#1A3A7D] text-sm bg-white hover:bg-blue-50 transition-all hover:gap-3 active:scale-[.97] shadow-xl no-underline"
              >
                Voir les offres <ArrowRight size={16} />
              </Link>
              <a
                href="mailto:contact@cerimme.ma"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-sm border border-white/25 bg-white/10 hover:bg-white/20 transition-all no-underline backdrop-blur-sm"
              >
                <Mail size={15} /> Contacter notre équipe
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
