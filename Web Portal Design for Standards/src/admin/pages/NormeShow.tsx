import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import DashboardLayout from '../components/DashboardLayout';
import { NormeControllerService } from '../api/generated';
import type { NormeResponse } from '../api/generated';
import { toast } from '../utils/toast';
import NormesService from '../api/normes';

export default function NormeShow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<NormeResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    NormeControllerService.findById(Number(id))
      .then((resp) => setItem(resp))
      .catch(() => toast.error('Impossible de charger la norme'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!id) return;
    try {
      const response = await NormesService.downloadPdf(Number(id));
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `norme-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      toast.error(e?.message || 'PDF introuvable');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-[#2E5AAC] mb-1">Vue admin</p>
          <h2 className="text-2xl font-semibold">Détail de la norme</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate(`/gestion/normes/${id}`)} className="bg-[#2E5AAC] text-white px-4 py-2 rounded">Editer</button>
          <button
            onClick={handleDownloadPdf}
            disabled={!item?.hasPdf}
            title={!item?.hasPdf ? 'Aucun PDF disponible' : undefined}
            className="border border-[#2E5AAC] text-[#2E5AAC] px-4 py-2 rounded disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Télécharger PDF
          </button>
        </div>
      </div>

      {loading ? (
        <div>Chargement...</div>
      ) : item ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gradient-to-br from-[#0B1B3A] via-[#0E2B5A] to-[#102347] text-white border border-white/10 rounded-xl p-6 shadow-[0_0_30px_rgba(46,90,172,0.25)] relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2E5AAC] via-[#7DD3FC] to-[#F97316]" />
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs uppercase tracking-wide text-white/60">Reference</div>
                <div className="text-2xl font-semibold">{item.reference}</div>
                <div className="text-white/70 mt-2">{item.titreFr || 'Titre FR non renseigné'}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/60">ICS Niveau 3</div>
                <div className="text-lg font-semibold">{item.icsLevel3Code || '—'}</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><span className="text-white/60">Titre EN:</span> {item.titreEn || '—'}</div>
              <div><span className="text-white/60">Titre DE:</span> {item.titreDe || '—'}</div>
              <div><span className="text-white/60">Date publication:</span> {item.publicationDate || '—'}</div>
              <div><span className="text-white/60">Statut:</span> {item.statutCode || '—'}</div>
              <div><span className="text-white/60">Type document:</span> {item.documentTypeCode || '—'}</div>
              <div><span className="text-white/60">Collection:</span> {item.collectionCode || '—'}</div>
              <div><span className="text-white/60">Branche industrielle:</span> {item.industrialBranchCode || '—'}</div>
              <div><span className="text-white/60">Famille produit:</span> {item.productFamilyCode || '—'}</div>
              <div><span className="text-white/60">Sous-famille:</span> {item.subFamilyCode || '—'}</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#0B1B3A] via-[#0E2B5A] to-[#102347] text-white border border-white/10 rounded-xl p-6 shadow-[0_0_30px_rgba(46,90,172,0.25)]">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/60">Résumé</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div><span className="text-white/60">Identifiant:</span> {item.documentIdentifier || '—'}</div>
              <div><span className="text-white/60">Descripteur FR:</span> {item.descripteurFr || '—'}</div>
              <div><span className="text-white/60">Descripteur EN:</span> {item.descripteurEn || '—'}</div>
              <div><span className="text-white/60">Index AFNOR:</span> {item.afnorIndex || '—'}</div>
              <div><span className="text-white/60">Tirage:</span> {item.printNumber || '—'}</div>
              <div><span className="text-white/60">Date tirage:</span> {item.printDate || '—'}</div>
            </div>
          </div>
        </div>
      ) : (
        <div>Aucune norme trouvée.</div>
      )}
    </DashboardLayout>
  );
}
