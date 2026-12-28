import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  Search, Filter, ChevronDown, FileText, Calendar, Download, Eye,
  ChevronLeft, ChevronRight, AlertCircle, Loader2, X,
} from 'lucide-react';
import {
  fetchNormes, fetchLookups,
  type LookupItem, type CatalogueFilters,
} from '../api/catalogue';
import type { NormeResponse } from '../../admin/api/generated/models/NormeResponse';

const PAGE_SIZE = 20;

function statutStyle(code?: string): { bg: string; color: string; label: string } {
  switch (code) {
    case 'EN_VIGUEUR':  return { bg: '#DCFCE7', color: '#15803D', label: 'En vigueur' };
    case 'ANNULEE':     return { bg: '#FEE2E2', color: '#DC2626', label: 'Annulée' };
    case 'EN_REVISION': return { bg: '#FEF9C3', color: '#CA8A04', label: 'En révision' };
    default:            return { bg: '#F1F5F9', color: '#64748B', label: code?.replace(/_/g, ' ') ?? '—' };
  }
}

export default function StandardsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search,   setSearch]   = useState(searchParams.get('search')   ?? '');
  const [statutId, setStatutId] = useState<number | undefined>(
    searchParams.get('statutId') ? Number(searchParams.get('statutId')) : undefined,
  );
  const [ics1Id, setIcs1Id] = useState<number | undefined>(
    searchParams.get('ics1') ? Number(searchParams.get('ics1')) : undefined,
  );
  const [ics2Id, setIcs2Id] = useState<number | undefined>(
    searchParams.get('ics2') ? Number(searchParams.get('ics2')) : undefined,
  );
  const [ics3Id, setIcs3Id] = useState<number | undefined>(
    searchParams.get('ics3') ? Number(searchParams.get('ics3')) : undefined,
  );
  const [page, setPage]               = useState(Number(searchParams.get('page') ?? 0));
  const [showFilters, setShowFilters] = useState(false);

  const [statuts,    setStatuts]    = useState<LookupItem[]>([]);
  const [icsLevel1s, setIcsLevel1s] = useState<LookupItem[]>([]);
  const [icsLevel2s, setIcsLevel2s] = useState<LookupItem[]>([]);
  const [icsLevel3s, setIcsLevel3s] = useState<LookupItem[]>([]);

  const [normes,        setNormes]        = useState<NormeResponse[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages,    setTotalPages]    = useState(0);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState<string | null>(null);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchLookups('STATUT').then(setStatuts).catch(() => {});
    fetchLookups('ICS_LEVEL1').then(setIcsLevel1s).catch(() => {});
  }, []);

  useEffect(() => {
    setIcs2Id(undefined); setIcs3Id(undefined);
    setIcsLevel2s([]); setIcsLevel3s([]);
    if (ics1Id != null) fetchLookups('ICS_LEVEL2', ics1Id).then(setIcsLevel2s).catch(() => {});
  }, [ics1Id]);

  useEffect(() => {
    setIcs3Id(undefined); setIcsLevel3s([]);
    if (ics2Id != null) fetchLookups('ICS_LEVEL3', ics2Id).then(setIcsLevel3s).catch(() => {});
  }, [ics2Id]);

  const doFetch = (filters: CatalogueFilters) => {
    setLoading(true); setError(null);
    fetchNormes(filters)
      .then(data => {
        setNormes(data.content ?? []);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      })
      .catch(() => setError('Impossible de charger le catalogue. Vérifiez votre connexion.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const filters: CatalogueFilters = {
        search: search || undefined, statutId,
        icsLevel1Id: ics1Id, icsLevel2Id: ics2Id, icsLevel3Id: ics3Id,
        page, size: PAGE_SIZE, sort: 'publicationDate,desc',
      };
      doFetch(filters);
      const sp = new URLSearchParams();
      if (search)           sp.set('search',   search);
      if (statutId != null) sp.set('statutId', String(statutId));
      if (ics1Id   != null) sp.set('ics1',     String(ics1Id));
      if (ics2Id   != null) sp.set('ics2',     String(ics2Id));
      if (ics3Id   != null) sp.set('ics3',     String(ics3Id));
      if (page > 0)         sp.set('page',     String(page));
      setSearchParams(sp, { replace: true });
    }, 300);
    return () => { if (debounceTimer.current) clearTimeout(debounceTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statutId, ics1Id, ics2Id, ics3Id, page]);

  const handleSearchChange = (val: string) => { setSearch(val);                          setPage(0); };
  const handleStatutChange = (val: string) => { setStatutId(val ? Number(val) : undefined); setPage(0); };
  const handleIcs1Change   = (val: string) => { setIcs1Id(val ? Number(val) : undefined);   setPage(0); };
  const handleIcs2Change   = (val: string) => { setIcs2Id(val ? Number(val) : undefined);   setPage(0); };
  const handleIcs3Change   = (val: string) => { setIcs3Id(val ? Number(val) : undefined);   setPage(0); };

  const clearFilters = () => {
    setSearch(''); setStatutId(undefined);
    setIcs1Id(undefined); setIcs2Id(undefined); setIcs3Id(undefined);
    setPage(0);
  };

  const activeFilterCount = [search, statutId, ics1Id, ics2Id, ics3Id].filter(v => v != null && v !== '').length;

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-20 px-6"
        style={{ background: 'linear-gradient(160deg, #0C2461 0%, #1A3A7D 30%, #2E5AAC 60%, #93C5FD 80%, #EEF5FF 93%, #FFFFFF 100%)' }}
      >
        {/* Blobs */}
        <div className="animate-blob absolute -top-24 -left-24 w-96 h-96 opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #60A5FA, #2E5AAC)', filter: 'blur(70px)' }} />
        <div className="animate-float absolute bottom-0 right-0 w-72 h-72 opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #93C5FD, transparent)', filter: 'blur(60px)' }} />
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />

        <div className="relative container mx-auto max-w-4xl text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 mb-5 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-sm text-white/90 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            Base normative nationale — CERIMME
          </div>

          <h1 className="animate-fade-up-delay text-4xl md:text-5xl font-extrabold text-white leading-tight mb-4 tracking-tight">
            Catalogue des normes
            <br />
            <span style={{
              background: 'linear-gradient(90deg, #BFDBFE 0%, #fff 40%, #93C5FD 70%, #BFDBFE 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              industrielles
            </span>
          </h1>

          <p className="animate-fade-up-delay2 text-white/60 mb-10 max-w-xl mx-auto">
            Recherchez parmi plus de 3 660 normes nationales et internationales
          </p>

          {/* Search bar */}
          <form
            onSubmit={e => { e.preventDefault(); }}
            className="animate-fade-up-delay2 flex items-center max-w-2xl mx-auto rounded-2xl overflow-hidden bg-white shadow-[0_8px_40px_rgba(0,0,0,0.15)] border border-white/80"
          >
            <div className="flex items-center flex-1 px-5">
              <Search size={20} className="text-[#2E5AAC] shrink-0 mr-3" />
              <input
                type="text"
                value={search}
                onChange={e => handleSearchChange(e.target.value)}
                placeholder="Référence, titre, mot-clé…"
                className="flex-1 bg-transparent py-4 text-[#1A3A7D] placeholder-[#94A3B8] outline-none text-sm font-medium"
              />
              {search && (
                <button type="button" onClick={() => handleSearchChange('')} className="text-gray-400 hover:text-gray-600 ml-2">
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(v => !v)}
              className="m-2 flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all border"
              style={{
                background: showFilters ? 'rgba(46,90,172,0.1)' : 'transparent',
                color: '#2E5AAC',
                borderColor: 'rgba(46,90,172,0.15)',
              }}
            >
              <Filter size={15} />
              Filtres
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#2E5AAC] text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </form>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 inset-x-0 pointer-events-none">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-12 md:h-14" fill="white">
            <path d="M0,30 C480,60 960,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </div>

      {/* ── Filter panel ── */}
      {showFilters && (
        <div className="border-b border-[#E8F0FC] bg-[#F8FBFF] px-6 py-6">
          <div className="container mx-auto max-w-4xl">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Statut', value: statutId ?? '', onChange: handleStatutChange,
                  options: statuts.map(s => ({ value: s.id, label: s.name || s.code })),
                  placeholder: 'Tous les statuts', disabled: false,
                },
                {
                  label: 'ICS Niveau 1', value: ics1Id ?? '', onChange: handleIcs1Change,
                  options: icsLevel1s.map(s => ({ value: s.id, label: `${s.code}${s.name ? ` — ${s.name}` : ''}` })),
                  placeholder: 'Tous', disabled: false,
                },
                {
                  label: 'ICS Niveau 2', value: ics2Id ?? '', onChange: handleIcs2Change,
                  options: icsLevel2s.map(s => ({ value: s.id, label: `${s.code}${s.name ? ` — ${s.name}` : ''}` })),
                  placeholder: 'Tous', disabled: ics1Id == null,
                },
                {
                  label: 'ICS Niveau 3', value: ics3Id ?? '', onChange: handleIcs3Change,
                  options: icsLevel3s.map(s => ({ value: s.id, label: `${s.code}${s.name ? ` — ${s.name}` : ''}` })),
                  placeholder: 'Tous', disabled: ics2Id == null,
                },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-xs font-semibold text-[#4A5568] uppercase tracking-wider mb-1.5">{f.label}</label>
                  <select
                    value={String(f.value)}
                    onChange={e => f.onChange(e.target.value)}
                    disabled={f.disabled}
                    className="w-full px-3 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-sm text-[#1A3A7D] focus:outline-none focus:ring-2 focus:ring-[#2E5AAC] focus:border-[#2E5AAC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <option value="">{f.placeholder}</option>
                    {f.options.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            {activeFilterCount > 0 && (
              <div className="mt-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                >
                  <X size={14} /> Effacer les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Results ── */}
      <div className="container mx-auto max-w-4xl px-6 py-10">
        {/* Count row */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-[#4A4A4A]">
            {loading ? (
              <span className="flex items-center gap-2 text-[#2E5AAC]">
                <Loader2 size={14} className="animate-spin" /> Chargement…
              </span>
            ) : (
              <>
                <span className="text-[#2E5AAC] font-bold text-base">{totalElements.toLocaleString('fr-FR')}</span>
                {' '}norme{totalElements !== 1 ? 's' : ''} trouvée{totalElements !== 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6">
            <AlertCircle size={18} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Skeleton */}
        {loading && normes.length === 0 && (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[100px] bg-gradient-to-r from-[#F1F5F9] via-[#E2E8F0] to-[#F1F5F9] rounded-2xl animate-pulse" style={{ animationDelay: `${i * 0.05}s` }} />
            ))}
          </div>
        )}

        {/* Cards */}
        {!loading && normes.length > 0 && (
          <div className="space-y-3">
            {normes.map((n, i) => (
              <NormeCard key={n.id} norme={n} index={i} onDetail={() => navigate(`/standard/${n.id}`)} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && normes.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-[#EEF4FF] flex items-center justify-center mx-auto mb-4">
              <FileText size={36} className="text-[#2E5AAC]" />
            </div>
            <p className="text-[#1A3A7D] text-lg font-bold mb-1">Aucune norme trouvée</p>
            <p className="text-[#888] text-sm">Essayez d'affiner vos critères de recherche</p>
          </div>
        )}

        {totalPages > 1 && (
          <Pagination current={page} total={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  );
}

function NormeCard({ norme, index, onDetail }: { norme: NormeResponse; index: number; onDetail: () => void }) {
  const icsLabel = [norme.icsLevel1Code, norme.icsLevel2Code, norme.icsLevel3Code].filter(Boolean).join(' › ');
  const st = statutStyle(norme.statutCode);

  return (
    <div
      className="animate-fade-up group bg-white border border-[#E8F0FC] rounded-2xl p-5 hover:shadow-lg hover:border-[#2E5AAC]/30 transition-all duration-200 cursor-pointer"
      style={{ animationDelay: `${index * 0.04}s` }}
      onClick={onDetail}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="shrink-0 w-12 h-14 bg-[#EEF4FF] rounded-xl flex items-center justify-center group-hover:bg-[#2E5AAC] transition-colors duration-200">
          <FileText size={22} className="text-[#2E5AAC] group-hover:text-white transition-colors duration-200" />
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-bold text-[#2E5AAC] text-sm tracking-wide">{norme.reference}</span>
            {norme.statutCode && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                style={{ background: st.bg, color: st.color }}>
                {st.label}
              </span>
            )}
            {norme.mandatory && (
              <span className="px-2.5 py-0.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-full text-[11px] font-semibold">
                Obligatoire
              </span>
            )}
            {norme.hasPdf && (
              <span className="px-2.5 py-0.5 bg-[#EEF4FF] text-[#2E5AAC] rounded-full text-[11px] font-semibold flex items-center gap-1">
                <Download size={9} /> PDF
              </span>
            )}
          </div>

          <p className="text-[#1A3A7D] font-semibold text-sm line-clamp-1 mb-0.5">
            {norme.titreFr || norme.titreEn || '—'}
          </p>

          {norme.descripteurFr && (
            <p className="text-[#888] text-xs line-clamp-1">{norme.descripteurFr}</p>
          )}

          <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-[#999]">
            {norme.publicationDate && (
              <span className="flex items-center gap-1"><Calendar size={11} />{norme.publicationDate}</span>
            )}
            {icsLabel && <span className="text-[#2E5AAC]/70">{icsLabel}</span>}
            {norme.documentTypeCode && <span>{norme.documentTypeCode}</span>}
          </div>
        </div>

        {/* Action */}
        <button
          onClick={e => { e.stopPropagation(); onDetail(); }}
          className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95 shadow-sm"
          style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
        >
          <Eye size={14} /> Consulter
        </button>
      </div>
    </div>
  );
}

function Pagination({ current, total, onPageChange }: {
  current: number; total: number; onPageChange: (p: number) => void;
}) {
  const pages = buildPageRange(current, total);

  return (
    <div className="flex items-center justify-center gap-1.5 mt-12">
      <button
        onClick={() => onPageChange(current - 1)}
        disabled={current === 0}
        className="p-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#EEF4FF] hover:border-[#2E5AAC]/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft size={16} className="text-[#2E5AAC]" />
      </button>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`e-${i}`} className="px-1 text-[#CBD5E1] text-sm select-none">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(Number(p))}
            className="w-10 h-10 rounded-xl text-sm font-semibold border transition-all"
            style={
              Number(p) === current
                ? { background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)', color: '#fff', borderColor: 'transparent', boxShadow: '0 2px 8px rgba(46,90,172,0.3)' }
                : { background: 'white', color: '#4A4A4A', borderColor: '#E2E8F0' }
            }
          >
            {Number(p) + 1}
          </button>
        ),
      )}

      <button
        onClick={() => onPageChange(current + 1)}
        disabled={current >= total - 1}
        className="p-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#EEF4FF] hover:border-[#2E5AAC]/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronRight size={16} className="text-[#2E5AAC]" />
      </button>
    </div>
  );
}

function buildPageRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const pages: (number | '…')[] = [];
  pages.push(0);
  if (current > 2)         pages.push('…');
  for (let p = Math.max(1, current - 1); p <= Math.min(total - 2, current + 1); p++) pages.push(p);
  if (current < total - 3) pages.push('…');
  pages.push(total - 1);
  return pages;
}
