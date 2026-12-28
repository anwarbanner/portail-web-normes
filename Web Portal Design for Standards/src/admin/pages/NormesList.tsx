import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { LookupControllerService, NormeControllerService } from '../api/generated';
import type { LookupResponse, NormeResponse } from '../api/generated';
import { useNavigate } from 'react-router';
import { toast } from '../utils/toast';
import NormesService from '../api/normes';
import ExcelImportModal from '../components/ExcelImportModal';

export default function NormesList() {
  const [items, setItems] = useState<NormeResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [query, setQuery] = useState('');
  const [statut, setStatut] = useState('');
  const [statutOptions, setStatutOptions] = useState<LookupResponse[]>([]);
  const [showImport, setShowImport] = useState(false);
  const navigate = useNavigate();

  const fetch = async () => {
    setLoading(true);
    try {
      const resp = await NormeControllerService.findAll(
        { page: page - 1, size },
        query || undefined,
        statut ? Number(statut) : undefined
      );
      setItems(resp.content || []);
    } catch (e: any) {
      toast.error(e?.message || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!window.confirm('Supprimer cette norme ?')) return;

    try {
      await NormeControllerService.delete(id);
      setItems((prev) => prev.filter((s) => s.id !== id));
      toast.success('Norme supprimée');
    } catch (e: any) {
      toast.error(e?.message || 'Erreur lors de la suppression');
    }
  };

  const handleDownloadPdf = async (id?: number) => {
    if (!id) return;
    try {
      const response = await NormesService.downloadPdf(id);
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

  useEffect(() => {
    fetch();
  }, [page, query, statut]);

  useEffect(() => {
    LookupControllerService.findAll1('STATUT', { page: 0, size: 100 })
      .then((resp) => setStatutOptions(resp.content || []))
      .catch(() => setStatutOptions([]));
  }, []);

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Normes</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 border border-[#2E5AAC] text-[#2E5AAC] bg-white px-4 py-2 rounded hover:bg-[#E8F0FC] transition-colors text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Importer Excel
          </button>
          <button onClick={() => navigate('/gestion/normes/new')} className="bg-[#2E5AAC] text-white px-4 py-2 rounded">Nouvelle norme</button>
        </div>
      </div>

      {showImport && (
        <ExcelImportModal
          onClose={(refreshed) => {
            setShowImport(false);
            if (refreshed) fetch();
          }}
        />
      )}

      <div className="bg-white/70 backdrop-blur border border-white/30 p-4 rounded-xl shadow">
        <div className="flex gap-3 mb-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Recherche" className="border px-3 py-2 rounded flex-1" />
          <select value={statut} onChange={(e) => setStatut(e.target.value)} className="border px-3 py-2 rounded">
            <option value="">Tous les statuts</option>
            {statutOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.name}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div>Chargement...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((s) => (
              <div key={s.id} className="relative overflow-hidden bg-gradient-to-br from-[#0B1B3A] via-[#0E2B5A] to-[#102347] text-white rounded-xl p-5 border border-white/10 shadow-[0_0_30px_rgba(46,90,172,0.25)] transition-transform hover:-translate-y-1">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2E5AAC] via-[#7DD3FC] to-[#F97316]" />
                <div className="absolute -right-10 -top-10 w-24 h-24 bg-[#2E5AAC]/25 rounded-full blur-2xl" />
                <div className="text-xs uppercase tracking-wide text-white/60">Reference</div>
                <div className="text-xl font-semibold mt-1">{s.reference}</div>
                <div className="text-white/70 mt-2 min-h-[44px]">{s.titreFr || 'Titre FR non renseigné'}</div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs text-white/60">ICS Niveau 3</div>
                  <div className="text-sm font-semibold">{s.icsLevel3Code || '—'}</div>
                </div>

                <div className="mt-4 flex gap-3">
                  <button onClick={() => navigate(`/gestion/normes/${s.id}/show`)} className="px-3 py-1 rounded bg-white/10 hover:bg-white/20">Show</button>
                  <button onClick={() => navigate(`/gestion/normes/${s.id}`)} className="px-3 py-1 rounded bg-white/10 hover:bg-white/20">Editer</button>
                  <button onClick={() => handleDelete(s.id)} className="px-3 py-1 rounded bg-[#DC143C] hover:bg-[#B01030]">Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex justify-between items-center">
          <div />
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded">Prev</button>
            <span>Page {page}</span>
            <button onClick={() => setPage((p) => p + 1)} className="px-3 py-1 border rounded">Next</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
