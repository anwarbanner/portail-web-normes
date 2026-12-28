import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Loader2, AlertCircle, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchMyConsultations, type ConsultationItem, type ConsultationsPage } from '../api/abonnements';

export default function MesConsultationsPage() {
  const [data,    setData]    = useState<ConsultationsPage | null>(null);
  const [page,    setPage]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchMyConsultations(page, 20)
      .then(setData)
      .catch(() => setError('Impossible de charger l\'historique.'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8F0FC] to-white py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[#1A3A7D] text-3xl font-bold">Mes consultations</h1>
          <Link to="/mon-abonnement" className="text-sm text-[#2E5AAC] hover:underline">
            ← Mon abonnement
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 size={36} className="animate-spin text-[#2E5AAC]" />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {data && !loading && (
          <>
            <p className="text-sm text-[#666] mb-4">
              <span className="text-[#2E5AAC] font-semibold">{data.totalElements}</span> téléchargement{data.totalElements !== 1 ? 's' : ''} au total
            </p>

            {data.content.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
                <FileText size={40} className="text-gray-300 mx-auto mb-3" />
                <p className="text-[#4A4A4A] font-medium">Aucune consultation pour l'instant</p>
                <p className="text-[#666] text-sm mt-1">Téléchargez des normes depuis le catalogue pour les voir ici.</p>
                <Link to="/standards" className="inline-block mt-4 text-sm text-[#2E5AAC] hover:underline">
                  Parcourir le catalogue →
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-[#666] font-medium">Référence</th>
                      <th className="text-left px-4 py-3 text-[#666] font-medium hidden md:table-cell">Titre</th>
                      <th className="text-right px-4 py-3 text-[#666] font-medium">Date & heure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.content.map((c) => (
                      <ConsultationRow key={c.id} item={c} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button
                  onClick={() => setPage(p => p - 1)}
                  disabled={page === 0}
                  className="p-2 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm text-[#4A4A4A]">
                  Page {page + 1} / {data.totalPages}
                </span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= data.totalPages - 1}
                  className="p-2 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ConsultationRow({ item }: { item: ConsultationItem }) {
  const dt = new Date(item.dateConsultation);
  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <Link
          to={`/catalogue/${item.normeId}`}
          className="text-[#2E5AAC] hover:underline font-medium"
        >
          {item.normeReference}
        </Link>
      </td>
      <td className="px-4 py-3 text-[#4A4A4A] hidden md:table-cell truncate max-w-[280px]">
        {item.normeTitreFr}
      </td>
      <td className="px-4 py-3 text-right text-[#666] whitespace-nowrap">
        {dt.toLocaleDateString('fr-FR')}
        {' '}
        <span className="text-xs">{dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
      </td>
    </tr>
  );
}
