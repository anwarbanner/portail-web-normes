import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ChevronRight, FileText, Calendar, Building2, Download, Loader2,
  AlertCircle, CheckCircle2, Tag, BookOpen, Globe,
} from 'lucide-react';
import { fetchNormeById, downloadNormePdf } from '../api/catalogue';
import { getSession } from '../auth';
import type { NormeResponse } from '../../admin/api/generated/models/NormeResponse';

type LookupNameMap = Record<string, string>;

const BASE = import.meta.env.VITE_API_BASE || '';

function getAnyToken(): string {
  try {
    const adm = localStorage.getItem('adm_session');
    if (adm) { const t = JSON.parse(adm)?.token; if (t) return t; }
    const usr = localStorage.getItem('cerimme_user_session');
    if (usr) { const t = JSON.parse(usr)?.token; if (t) return t; }
  } catch { /* ignore */ }
  return '';
}

async function resolveLookupNames(n: NormeResponse): Promise<LookupNameMap> {
  const needed: Array<{ type: string; id?: number | null; code?: string | null }> = [
    { type: 'DOCUMENT_TYPE',    id: n.documentTypeId,     code: n.documentTypeCode },
    { type: 'COLLECTION',       id: n.collectionId,       code: n.collectionCode },
    { type: 'INDUSTRIAL_BRANCH', id: n.industrialBranchId, code: n.industrialBranchCode },
    { type: 'PRODUCT_FAMILY',   id: n.productFamilyId,    code: n.productFamilyCode },
    { type: 'SUB_FAMILY',       id: n.subFamilyId,        code: n.subFamilyCode },
    { type: 'FILTER1',          id: n.filter1Id,          code: n.filter1Code },
  ].filter(x => x.id != null || x.code);

  const types = [...new Set(needed.map(x => x.type))];
  const map: LookupNameMap = {};

  const token = getAnyToken();
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

  await Promise.all(types.map(async type => {
    try {
      const res = await fetch(`${BASE}/api/lookups/${type}?page=0&size=500`, { headers });
      if (!res.ok) return;
      const data = await res.json();
      const items: Array<{ id?: number; code?: string; name?: string }> =
        Array.isArray(data) ? data : (data.content ?? []);
      items.forEach(item => {
        const name = item.name ?? '';
        if (item.id   != null) map[`${type}:id:${item.id}`]     = name;
        if (item.code != null) map[`${type}:code:${item.code}`] = name;
      });
    } catch { /* silently fall back to code */ }
  }));

  return map;
}

function lookupName(
  map: LookupNameMap,
  type: string,
  id?: number | null,
  fallback?: string | null,
): string | undefined {
  if (id   != null && map[`${type}:id:${id}`])           return map[`${type}:id:${id}`];
  if (fallback     && map[`${type}:code:${fallback}`])   return map[`${type}:code:${fallback}`];
  return fallback ?? undefined;
}

type DlErrorState =
  | { type: '402'; message: string }
  | { type: '403'; message: string }
  | { type: 'error'; message: string }
  | null;

/* ── Status badge helper ── */
const statutBadgeClass: Record<string, string> = {
  EN_VIGUEUR:  'bg-green-100 text-green-800 border border-green-200',
  ANNULEE:     'bg-red-100 text-red-700 border border-red-200',
  EN_REVISION: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  PROJET:      'bg-blue-100 text-blue-700 border border-blue-200',
};
function statutBadge(code?: string) {
  return code ? (statutBadgeClass[code] ?? 'bg-gray-100 text-gray-700 border border-gray-200') : '';
}

/* ── Row helper ── */
function Row({ label, value }: { label: string; value?: string | boolean | number | null }) {
  if (value == null || value === '' || value === false) return null;
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0 text-sm">
      <span className="text-[#666666] shrink-0 mr-4">{label}</span>
      <span className="text-[#1A3A7D] font-medium text-right">{String(value)}</span>
    </div>
  );
}

export default function StandardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numId = Number(id);

  const [norme,       setNorme]       = useState<NormeResponse | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [dlError,     setDlError]     = useState<DlErrorState>(null);
  const [lkNames,     setLkNames]     = useState<LookupNameMap>({});

  useEffect(() => {
    if (!numId) { setError('Identifiant invalide'); setLoading(false); return; }
    setLoading(true);
    fetchNormeById(numId)
      .then(n => {
        setNorme(n);
        resolveLookupNames(n).then(setLkNames);
      })
      .catch(() => setError('Norme introuvable ou erreur serveur.'))
      .finally(() => setLoading(false));
  }, [numId]);

  const handleDownload = async () => {
    if (!norme?.id) return;
    const session = getSession();
    if (!session) {
      navigate(`/login?next=/standard/${norme.id}`);
      return;
    }
    setDownloading(true);
    setDlError(null);
    try {
      await downloadNormePdf(norme.id, norme.pdfOriginalName || `norme-${norme.id}.pdf`);
    } catch (err: any) {
      const status = err?.status as number | undefined;
      if (status === 401)       navigate(`/login?next=/standard/${norme.id}`);
      else if (status === 402)  setDlError({ type: '402', message: err.message });
      else if (status === 403)  setDlError({ type: '403', message: err.message });
      else                      setDlError({ type: 'error', message: 'Le téléchargement a échoué. Veuillez réessayer.' });
    } finally {
      setDownloading(false);
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-[#2E5AAC]" />
      </div>
    );
  }

  /* ── Error ── */
  if (error || !norme) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-[#4A4A4A]">
        <AlertCircle size={48} className="text-red-400" />
        <p className="text-lg font-medium">{error || 'Norme introuvable'}</p>
        <Link to="/standards" className="text-[#2E5AAC] hover:underline text-sm">
          ← Retour au catalogue
        </Link>
      </div>
    );
  }

  const icsLabel = [norme.icsLevel1Code, norme.icsLevel2Code, norme.icsLevel3Code]
    .filter(Boolean).join(' › ');
  const session  = getSession();
  const canDownload = !!norme.hasPdf;

  return (
    <div className="min-h-screen bg-white">
      {/* ── Breadcrumb ── */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-3">
          <div className="flex items-center gap-1.5 text-sm">
            <Link to="/" className="text-[#2E5AAC] hover:text-[#1A3A7D]">Accueil</Link>
            <ChevronRight size={14} className="text-gray-400" />
            <Link to="/standards" className="text-[#2E5AAC] hover:text-[#1A3A7D]">Catalogue</Link>
            <ChevronRight size={14} className="text-gray-400" />
            <span className="text-[#4A4A4A] truncate max-w-[280px]">{norme.reference}</span>
          </div>
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="bg-gradient-to-b from-[#E8F0FC] to-white">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: main info */}
            <div className="lg:col-span-2">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {norme.statutCode && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${statutBadge(norme.statutCode)}`}>
                    {norme.statutCode.replace(/_/g, ' ')}
                  </span>
                )}
                {(norme.documentTypeId != null || norme.documentTypeCode) && (
                  <span className="px-3 py-1 bg-[#2E5AAC] text-white rounded-full text-sm font-medium">
                    {lookupName(lkNames, 'DOCUMENT_TYPE', norme.documentTypeId, norme.documentTypeCode)}
                  </span>
                )}
                {norme.mandatory && (
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 border border-orange-200 rounded-full text-sm font-medium">
                    Obligatoire
                  </span>
                )}
                {norme.includedInSubscription && (
                  <span className="px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-sm font-medium flex items-center gap-1">
                    <CheckCircle2 size={13} /> Inclus abonnement
                  </span>
                )}
              </div>

              <h1 className="text-[#1A3A7D] text-3xl font-bold mb-1">{norme.reference}</h1>

              {norme.titreFr && (
                <p className="text-[#4A4A4A] text-lg leading-relaxed mb-2">{norme.titreFr}</p>
              )}
              {norme.titreEn && norme.titreEn !== norme.titreFr && (
                <p className="text-[#666666] text-sm mb-2 italic">{norme.titreEn}</p>
              )}
              {norme.titreDe && (
                <p className="text-[#666666] text-sm mb-4 italic">{norme.titreDe}</p>
              )}

              {/* Key meta cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
                {norme.publicationDate && (
                  <MetaCard icon={<Calendar size={16} />} label="Publication" value={norme.publicationDate} />
                )}
                {icsLabel && (
                  <MetaCard icon={<Building2 size={16} />} label="Classification ICS" value={icsLabel} />
                )}
                {norme.afnorIndex && (
                  <MetaCard icon={<Tag size={16} />} label="Index AFNOR" value={norme.afnorIndex} />
                )}
                {(norme.collectionId != null || norme.collectionCode) && (
                  <MetaCard icon={<BookOpen size={16} />} label="Collection"
                    value={lookupName(lkNames, 'COLLECTION', norme.collectionId, norme.collectionCode) ?? ''} />
                )}
                {(norme.industrialBranchId != null || norme.industrialBranchCode) && (
                  <MetaCard icon={<Globe size={16} />} label="Branche"
                    value={lookupName(lkNames, 'INDUSTRIAL_BRANCH', norme.industrialBranchId, norme.industrialBranchCode) ?? ''} />
                )}
              </div>
            </div>

            {/* Right: action card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24 border border-gray-100">
                <div className="flex items-center justify-center w-16 h-20 bg-[#E8F0FC] rounded-lg mx-auto mb-4">
                  <FileText size={36} className="text-[#2E5AAC]" />
                </div>

                {norme.hasPdf && norme.pdfOriginalName && (
                  <p className="text-center text-xs text-[#666666] mb-1">{norme.pdfOriginalName}</p>
                )}
                {norme.pdfSize && (
                  <p className="text-center text-xs text-[#666666] mb-4">
                    {(norme.pdfSize / 1024).toFixed(0)} Ko
                  </p>
                )}

                {/* Download button */}
                <button
                  onClick={handleDownload}
                  disabled={!canDownload || downloading}
                  title={!canDownload ? 'Aucun PDF disponible pour cette norme' : ''}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all mb-3 ${
                    !canDownload
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-[#2E5AAC] text-white hover:bg-[#1A3A7D] active:scale-[.98]'
                  }`}
                >
                  {downloading
                    ? <><Loader2 size={16} className="animate-spin" /> Téléchargement…</>
                    : <><Download size={16} /> {session ? 'Télécharger le PDF' : 'Connexion requise'}</>
                  }
                </button>

                {!canDownload && (
                  <p className="text-center text-xs text-[#999]">Pas de PDF disponible</p>
                )}
                {!session && canDownload && (
                  <p className="text-center text-xs text-[#666]">
                    Vous devez être connecté pour télécharger.{' '}
                    <Link to={`/login?next=/standard/${norme.id}`} className="text-[#2E5AAC] hover:underline">
                      Se connecter
                    </Link>
                  </p>
                )}

                {dlError?.type === '402' && (
                  <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                    <p className="font-semibold mb-0.5">Abonnement requis</p>
                    <p className="mb-1">{dlError.message}</p>
                    <Link to="/plans" className="text-[#2E5AAC] font-medium hover:underline">
                      Voir nos offres →
                    </Link>
                  </div>
                )}
                {dlError?.type === '403' && (
                  <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                    <p className="font-semibold mb-0.5">Limite atteinte</p>
                    <p>{dlError.message || 'Vous avez atteint la limite de consultations de votre plan.'}</p>
                  </div>
                )}
                {dlError?.type === 'error' && (
                  <p className="mt-2 text-xs text-red-600 text-center flex items-center justify-center gap-1">
                    <AlertCircle size={12} /> {dlError.message}
                  </p>
                )}

                <div className="border-t border-gray-100 pt-4 mt-4">
                  <Link
                    to="/standards"
                    className="block text-center text-sm text-[#2E5AAC] hover:text-[#1A3A7D] hover:underline"
                  >
                    ← Retour au catalogue
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Detail body ── */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Descripteurs */}
            {(norme.descripteurFr || norme.descripteurEn) && (
              <section>
                <h2 className="text-[#1A3A7D] text-xl font-semibold mb-3">Descripteurs</h2>
                {norme.descripteurFr && (
                  <div className="bg-[#E8F0FC] border-l-4 border-[#2E5AAC] rounded-r-lg px-4 py-3 mb-3">
                    <p className="text-xs text-[#666666] mb-1">Français</p>
                    <p className="text-[#1A3A7D] text-sm">{norme.descripteurFr}</p>
                  </div>
                )}
                {norme.descripteurEn && (
                  <div className="bg-gray-50 border-l-4 border-gray-300 rounded-r-lg px-4 py-3">
                    <p className="text-xs text-[#666666] mb-1">English</p>
                    <p className="text-[#4A4A4A] text-sm">{norme.descripteurEn}</p>
                  </div>
                )}
              </section>
            )}

            {/* Regulation */}
            {norme.regulationSpecifique && (
              <section>
                <h2 className="text-[#1A3A7D] text-xl font-semibold mb-3">Réglementation spécifique</h2>
                <p className="text-[#4A4A4A] text-sm leading-relaxed">{norme.regulationSpecifique}</p>
              </section>
            )}
          </div>

          {/* Technical sidebar */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-[#1A3A7D] font-semibold text-sm uppercase tracking-wide mb-4">
                Informations techniques
              </h3>
              <div>
                <Row label="Référence"            value={norme.reference} />
                <Row label="Date publication"     value={norme.publicationDate} />
                <Row label="Date tirage"          value={norme.printDate} />
                <Row label="Numéro tirage"        value={norme.printNumber} />
                <Row label="Identifiant doc."     value={norme.documentIdentifier} />
                <Row label="Type document"        value={lookupName(lkNames, 'DOCUMENT_TYPE',    norme.documentTypeId,     norme.documentTypeCode)} />
                <Row label="Collection"           value={lookupName(lkNames, 'COLLECTION',       norme.collectionId,       norme.collectionCode)} />
                <Row label="Branche industrielle" value={lookupName(lkNames, 'INDUSTRIAL_BRANCH', norme.industrialBranchId, norme.industrialBranchCode)} />
                <Row label="Famille produit"      value={lookupName(lkNames, 'PRODUCT_FAMILY',   norme.productFamilyId,    norme.productFamilyCode)} />
                <Row label="Sous-famille"         value={lookupName(lkNames, 'SUB_FAMILY',       norme.subFamilyId,        norme.subFamilyCode)} />
                <Row label="Filtre 1"             value={lookupName(lkNames, 'FILTER1',          norme.filter1Id,          norme.filter1Code)} />
                <Row label="ICS Niveau 1"         value={norme.icsLevel1Code} />
                <Row label="ICS Niveau 2"         value={norme.icsLevel2Code} />
                <Row label="ICS Niveau 3"         value={norme.icsLevel3Code} />
                <Row label="Index AFNOR"          value={norme.afnorIndex} />
                <Row label="Obligatoire"          value={norme.mandatory ? 'Oui' : null} />
                <Row label="Inclus abonnement"    value={norme.includedInSubscription ? 'Oui' : null} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 bg-white rounded-lg p-3 shadow-sm border border-gray-100">
      <span className="text-[#2E5AAC] mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <div className="text-xs text-[#666666]">{label}</div>
        <div className="text-sm font-semibold text-[#1A3A7D] truncate">{value}</div>
      </div>
    </div>
  );
}
