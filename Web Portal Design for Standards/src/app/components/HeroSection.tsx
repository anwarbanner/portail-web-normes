import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, ArrowRight, ShieldCheck, Zap, BookOpen, Star } from 'lucide-react';

export default function HeroSection() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/catalogue?search=${encodeURIComponent(query.trim())}` : '/catalogue');
  };

  return (
    <section
      className="relative overflow-hidden min-h-[96vh] flex flex-col justify-center"
      style={{ background: 'linear-gradient(170deg, #0C2461 0%, #1A3A7D 22%, #2E5AAC 50%, #6BA3E8 68%, #C8DEFF 82%, #EEF5FF 92%, #FFFFFF 100%)' }}
    >
      {/* Animated blobs */}
      <div
        className="animate-blob absolute -top-32 -left-32 w-[520px] h-[520px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #60A5FA, #2E5AAC)', filter: 'blur(60px)' }}
      />
      <div
        className="animate-blob-delay absolute -bottom-40 -right-24 w-[420px] h-[420px] opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #93C5FD, #1A3A7D)', filter: 'blur(80px)' }}
      />
      <div
        className="animate-float absolute top-1/3 right-1/4 w-72 h-72 opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #BFDBFE, transparent)', filter: 'blur(50px)' }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Floating decorative circles */}
      <div className="animate-float-reverse absolute top-20 right-16 w-14 h-14 rounded-full border-2 border-white/20 opacity-60 pointer-events-none" />
      <div className="animate-float absolute top-40 right-40 w-5 h-5 rounded-full bg-white/30 pointer-events-none" />
      <div className="animate-float-reverse absolute bottom-40 left-20 w-8 h-8 rounded-full border border-blue-300/40 opacity-50 pointer-events-none" />
      <div className="animate-float absolute bottom-32 left-48 w-3 h-3 rounded-full bg-blue-200/60 pointer-events-none" />

      {/* Content */}
      <div className="relative container mx-auto px-6 pt-16 pb-28">
        <div className="max-w-4xl mx-auto text-center">

          {/* Badge */}
          <div className="animate-fade-up inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-white/25 bg-white/15 backdrop-blur-sm text-sm text-white/90 font-medium">
            <span className="relative flex w-2 h-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full w-2 h-2 bg-green-400" />
            </span>
            Plateforme CERIMME — Base normative nationale
          </div>

          {/* Headline */}
          <h1 className="animate-fade-up-delay text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
            Le portail de référence
            <br />
            <span
              className="animate-shine"
              style={{
                background: 'linear-gradient(90deg, #BFDBFE 0%, #FFFFFF 40%, #93C5FD 60%, #BFDBFE 100%)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              pour les normes industrielles
            </span>
          </h1>

          <p className="animate-fade-up-delay2 text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
            Accédez instantanément à l'intégralité des normes techniques nationales et internationales.
            Recherchez, consultez et téléchargez en toute simplicité.
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="animate-fade-up-delay2 flex items-center max-w-2xl mx-auto mb-10 rounded-2xl overflow-hidden bg-white shadow-[0_8px_40px_rgba(0,0,0,0.15)] border border-white/80"
          >
            <div className="flex items-center flex-1 px-5">
              <Search size={20} className="text-[#2E5AAC] shrink-0 mr-3" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Rechercher une norme, une référence, un domaine…"
                className="flex-1 bg-transparent py-4 text-[#1A3A7D] placeholder-[#94A3B8] outline-none text-sm font-medium"
              />
            </div>
            <button
              type="submit"
              className="m-2 px-6 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90 active:scale-[.97] shadow-md"
              style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
            >
              Rechercher
            </button>
          </form>

          {/* CTA buttons */}
          <div className="animate-fade-up-delay3 flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-sm bg-white/20 border border-white/30 backdrop-blur-sm hover:bg-white/30 transition-all hover:gap-3 no-underline"
            >
              Explorer le catalogue <ArrowRight size={16} />
            </Link>
            <Link
              to="/plans"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-[#1A3A7D] text-sm bg-white hover:bg-blue-50 transition-all shadow-lg no-underline"
            >
              <Star size={15} className="text-[#F59E0B]" /> Voir nos offres
            </Link>
          </div>

          {/* Trust strip */}
          <div className="animate-fade-up-delay3 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 text-white/55 text-xs">
            <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-green-400" /> Normes certifiées et validées</span>
            <span className="w-px h-3 bg-white/20 hidden sm:block" />
            <span className="flex items-center gap-2"><Zap size={14} className="text-yellow-300" /> Mise à jour en temps réel</span>
            <span className="w-px h-3 bg-white/20 hidden sm:block" />
            <span className="flex items-center gap-2"><BookOpen size={14} className="text-blue-200" /> +3 660 normes disponibles</span>
          </div>
        </div>
      </div>

      {/* Wave transition to white */}
      <div className="absolute bottom-0 inset-x-0 pointer-events-none">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-16 md:h-20" fill="white">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
        </svg>
      </div>
    </section>
  );
}
