import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Wrench, Cog, Zap, Cpu, FileText, Calendar, Search,
  ChevronLeft, ChevronRight, ArrowLeft, Loader2, AlertCircle,
} from 'lucide-react';
import { fetchNormes } from '../api/catalogue';
import type { NormeResponse } from '../../admin/api/generated/models/NormeResponse';

const BRANCH_META: Record<number, {
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  description: string;
  details: string[];
  iconColor: string;
  iconBg: string;
  gradientFrom: string;
  gradientTo: string;
}> = {
  1: {
    label: 'Industries Métallurgiques',
    shortLabel: 'Métallurgie',
    icon: Wrench,
    description: 'Normes couvrant la métallurgie, la transformation des métaux, les alliages et les procédés de fabrication métallique.',
    details: [
      'Aciers et alliages ferreux',
      'Métaux non ferreux et alliages',
      'Traitements thermiques et de surface',
      'Soudage et assemblage métallique',
      'Contrôle qualité des produits métalliques',
    ],
    iconColor: '#B45309',
    iconBg: '#FEF3C7',
    gradientFrom: '#78350F',
    gradientTo: '#B45309',
  },
  2: {
    label: 'Industries Mécaniques',
    shortLabel: 'Mécanique',
    icon: Cog,
    description: 'Standards mécaniques couvrant la conception, la fabrication et l\'assemblage des systèmes et équipements mécaniques.',
    details: [
      'Conception et calcul des structures',
      'Machines-outils et équipements',
      'Transmission et entraînement',
      'Hydraulique et pneumatique',
      'Métrologie et tolérances',
    ],
    iconColor: '#1D4ED8',
    iconBg: '#DBEAFE',
    gradientFrom: '#1E3A8A',
    gradientTo: '#1D4ED8',
  },
  3: {
    label: 'Industries Électriques',
    shortLabel: 'Électrique',
    icon: Zap,
    description: 'Normes électriques pour les installations, les équipements haute et basse tension, et la sécurité électrique.',
    details: [
      'Installations électriques basse tension',
      'Équipements haute tension',
      'Protection contre les chocs électriques',
      'Câbles et conducteurs électriques',
      'Appareillage de coupure et commande',
    ],
    iconColor: '#15803D',
    iconBg: '#DCFCE7',
    gradientFrom: '#14532D',
    gradientTo: '#15803D',
  },
  4: {
    label: 'Industries Électroniques',
    shortLabel: 'Électronique',
    icon: Cpu,
    description: 'Standards électroniques couvrant les composants, circuits intégrés, équipements électroniques et compatibilité électromagnétique.',
    details: [
      'Composants électroniques passifs et actifs',
      'Circuits imprimés et assemblage',
      'Compatibilité électromagnétique (CEM)',
      'Équipements de télécommunication',
      'Systèmes embarqués et microcontrôleurs',
    ],
    iconColor: '#7C3AED',
    iconBg: '#EDE9FE',
    gradientFrom: '#4C1D95',
    gradientTo: '#7C3AED',
  },
};

const PAGE_SIZE = 12;

export default function CategoryPage() {
  const { branchId } = useParams<{ branchId: string }>();
  const navigate = useNavigate();
  const id = Number(branchId);
  const meta = BRANCH_META[id];

  const [normes,    setNormes]    = useState<NormeResponse[]>([]);
  const [total,     setTotal]     = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page,      setPage]      = useState(0);
  const [search,    setSearch]    = useState('');
  const [inputVal,  setInputVal]  = useState('');
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  const load = useCallback((p: number, q: string) => {
    setLoading(true);
    setError(null);
    fetchNormes({ industrialBranchId: id, search: q || undefined, page: p, size: PAGE_SIZE, sort: 'id,desc' })
      .then(data => {
        setNormes(data.content ?? []);
        setTotal(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      })
      .catch(() => setError('Impossible de charger les normes. Veuillez réessayer.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(0, ''); }, [load]);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(inputVal);
      setPage(0);
      load(0, inputVal);
    }, 350);
    return () => clearTimeout(t);
  }, [inputVal]);

  const goTo = (p: number) => { setPage(p); load(p, search); };

  if (!meta) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-[#666]">
        <AlertCircle size={40} className="text-red-400" />
        <p>Catégorie introuvable.</p>
        <button onClick={() => navigate(-1)} className="text-[#2E5AAC] hover:underline text-sm">← Retour</button>
      </div>
    );
  }

  const Icon = meta.icon;

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Hero */}
      <div
        className="text-white py-16 px-6"
        style={{ background: `linear-gradient(135deg, ${meta.gradientFrom}, ${meta.gradientTo})` }}
      >
        <div className="container mx-auto max-w-5xl">
          <Link to="/" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-8 transition-colors">
            <ArrowLeft size={15} /> Accueil
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="p-5 rounded-2xl" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <Icon size={48} className="text-white" />
            </div>

            <div className="flex-1">
              <p className="text-white/60 text-sm uppercase tracking-widest mb-1">Catégorie</p>
              <h1 className="text-3xl md:text-4xl font-bold mb-3">{meta.label}</h1>
              <p className="text-white/80 text-base max-w-2xl leading-relaxed">{meta.description}</p>
            </div>

            {!loading && (
              <div className="bg-white/15 rounded-2xl px-6 py-4 text-center shrink-0">
                <div className="text-3xl font-bold">{total.toLocaleString('fr-FR')}</div>
                <div className="text-white/70 text-xs mt-1">norme{total !== 1 ? 's' : ''}</div>
              </div>
            )}
          </div>

          {/* Domain tags */}
          <div className="flex flex-wrap gap-2 mt-8">
            {meta.details.map(d => (
              <span key={d} className="bg-white/15 text-white/90 text-xs px-3 py-1.5 rounded-full">
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-5xl px-6 py-10">
        {/* Search bar */}
        <div className="relative mb-8">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" />
          <input
            type="text"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            placeholder={`Rechercher dans ${meta.shortLabel}…`}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]/30 focus:border-[#2E5AAC]"
          />
        </div>

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={40} className="animate-spin text-[#2E5AAC]" />
          </div>
        ) : normes.length === 0 ? (
          <div className="text-center py-16 text-[#888]">
            <FileText size={40} className="mx-auto mb-3 text-gray-300" />
            <p>{search ? `Aucun résultat pour « ${search} »` : 'Aucune norme disponible dans cette catégorie.'}</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#888] mb-5">
              {total.toLocaleString('fr-FR')} norme{total !== 1 ? 's' : ''}
              {search && <> correspondant à « <span className="font-medium text-[#4A4A4A]">{search}</span> »</>}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {normes.map(n => (
                <NormeCard key={n.id} norme={n} meta={meta} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10">
                <button
                  onClick={() => goTo(page - 1)}
                  disabled={page === 0}
                  className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-sm text-[#4A4A4A]">
                  Page <span className="font-semibold">{page + 1}</span> sur <span className="font-semibold">{totalPages}</span>
                </span>
                <button
                  onClick={() => goTo(page + 1)}
                  disabled={page >= totalPages - 1}
                  className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function NormeCard({
  norme,
  meta,
}: {
  norme: NormeResponse;
  meta: typeof BRANCH_META[number];
}) {
  return (
    <Link
      to={`/catalogue/${norme.id}`}
      className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-[#2E5AAC]/40 transition-all flex flex-col group no-underline"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="p-2 rounded-lg shrink-0 mt-0.5" style={{ backgroundColor: meta.iconBg }}>
          <FileText size={14} style={{ color: meta.iconColor }} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#1A3A7D] truncate group-hover:text-[#2E5AAC] transition-colors">
            {norme.reference}
          </p>
          {norme.documentTypeCode && (
            <span className="text-[10px] text-[#888]">{norme.documentTypeCode}</span>
          )}
        </div>
      </div>

      <p className="text-[#4A4A4A] text-sm leading-relaxed flex-1 line-clamp-3 mb-4">
        {norme.titreFr || norme.titreEn || 'Titre non renseigné'}
      </p>

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
        {norme.publicationDate ? (
          <div className="flex items-center gap-1 text-xs text-[#888]">
            <Calendar size={12} />
            {new Date(norme.publicationDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
          </div>
        ) : <span />}

        {norme.hasPdf && (
          <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-medium">
            PDF disponible
          </span>
        )}
      </div>
    </Link>
  );
}
