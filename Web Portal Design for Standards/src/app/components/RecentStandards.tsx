import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Calendar, ArrowRight, FileText, Loader2, ArrowUpRight } from 'lucide-react';
import { fetchNormes } from '../api/catalogue';
import type { NormeResponse } from '../../admin/api/generated/models/NormeResponse';

const BRANCH_META: Record<number, { label: string; color: string; bg: string }> = {
  1: { label: 'Métallurgie',  color: '#D97706', bg: '#FFFBEB' },
  2: { label: 'Mécanique',    color: '#2E5AAC', bg: '#EEF4FF' },
  3: { label: 'Électrique',   color: '#059669', bg: '#ECFDF5' },
  4: { label: 'Électronique', color: '#7C3AED', bg: '#F5F3FF' },
};

export default function RecentStandards() {
  const [normes,  setNormes]  = useState<NormeResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNormes({ sort: 'id,desc', size: 6 })
      .then(p => setNormes(p.content ?? []))
      .catch(() => setNormes([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-white py-24">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="inline-block text-[#2E5AAC] text-sm font-bold uppercase tracking-widest mb-3 px-4 py-1.5 bg-[#EEF4FF] rounded-full">
              Dernières publications
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A3A7D]">
              Normes Récentes
            </h2>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 text-sm text-[#2E5AAC] font-semibold hover:gap-3 transition-all no-underline whitespace-nowrap"
          >
            Tout le catalogue <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={36} className="animate-spin text-[#2E5AAC]" />
          </div>
        ) : normes.length === 0 ? (
          <div className="text-center text-[#999] py-16 text-sm">
            Aucune norme disponible pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {normes.map((n, i) => (
              <NormeCard key={n.id} norme={n} delay={`${i * 0.08}s`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function NormeCard({ norme, delay }: { norme: NormeResponse; delay: string }) {
  const branch = norme.industrialBranchId ? BRANCH_META[norme.industrialBranchId] : null;

  return (
    <Link
      to={`/catalogue/${norme.id}`}
      className="animate-fade-up group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 hover:shadow-xl hover:border-blue-100 transition-all duration-300 no-underline"
      style={{ animationDelay: delay }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[#EEF4FF]">
            <FileText size={14} className="text-[#2E5AAC]" />
          </div>
          <span className="text-[#2E5AAC] font-bold text-sm">{norme.reference}</span>
        </div>
        <ArrowUpRight
          size={15}
          className="text-gray-300 group-hover:text-[#2E5AAC] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
        />
      </div>

      {/* Branch badge */}
      {branch && (
        <span
          className="inline-flex items-center self-start mb-3 px-2.5 py-1 rounded-full text-[11px] font-semibold"
          style={{ color: branch.color, background: branch.bg }}
        >
          {branch.label}
        </span>
      )}

      {/* Title */}
      <p className="text-[#333] text-sm leading-relaxed flex-1 line-clamp-2 mb-4 group-hover:text-[#1A3A7D] transition-colors">
        {norme.titreFr || 'Titre non renseigné'}
      </p>

      {/* Date */}
      {norme.publicationDate && (
        <div className="flex items-center gap-1.5 text-xs text-[#999] mt-auto pt-3 border-t border-gray-50">
          <Calendar size={12} />
          {new Date(norme.publicationDate).toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'short', year: 'numeric',
          })}
        </div>
      )}
    </Link>
  );
}
