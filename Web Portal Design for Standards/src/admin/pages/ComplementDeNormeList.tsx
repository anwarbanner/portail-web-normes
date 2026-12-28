import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { ChevronLeft, ChevronRight, FileSpreadsheet, Plus, Pencil, Search, Trash2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import LookupExcelImportModal from '../components/LookupExcelImportModal';
import LookupsService from '../api/lookups';
import { getLookupTypeLabel, isLookupType, LOOKUP_TYPE_OPTIONS } from '../lookupTypes';
import type { LookupResponse } from '../api/generated';
import { toast } from '../utils/toast';

const getParentDisplayValue = (item: LookupResponse) => {
  if (!item.parentCode) return item.parentId ?? '—';

  return item.parentName ? `${item.parentCode} - ${item.parentName}` : item.parentCode;
};

export default function ComplementDeNormeList() {
  const { type } = useParams<{ type?: string }>();
  const navigate = useNavigate();
  const lookupType = useMemo(() => (isLookupType(type) ? type : null), [type]);
  const [items, setItems] = useState<LookupResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [showImport, setShowImport] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!lookupType) return;

    setLoading(true);
    LookupsService.list(lookupType, Math.max(page - 1, 0), pageSize)
      .then((response) => {
        setItems(response.content || []);
        setTotalPages(response.totalPages || 1);
        setTotalElements(response.totalElements || 0);
        if (response.number !== undefined) {
          setPage(response.number + 1);
        }
      })
      .catch((error: any) => toast.error(error?.message || 'Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [lookupType, page, reloadKey]);

  useEffect(() => {
    setPage(1);
  }, [lookupType, query]);

  if (!lookupType) {
    return <Navigate to="/gestion/complement-de-norme/STATUT" replace />;
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (!normalizedQuery) return true;

    const searchable = [item.code, item.name, item.description, item.parentCode, item.parentName, String(item.parentId ?? '')]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });

  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems;

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!window.confirm('Supprimer cet élément ?')) return;

    try {
      await LookupsService.delete(lookupType, id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success('Élément supprimé');
    } catch (error: any) {
      toast.error(error?.message || 'Erreur de suppression');
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-4 mb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-[#2E5AAC] mb-1">Complément de norme</p>
          <h2 className="text-2xl font-semibold">{getLookupTypeLabel(lookupType)}</h2>
          <p className="text-sm text-[#666666]">CRUD des valeurs utilisées par les formulaires et les filtres.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={lookupType}
            onChange={(event) => navigate(`/gestion/complement-de-norme/${event.target.value}`)}
            className="border border-gray-300 rounded px-3 py-2 bg-white"
          >
            {LOOKUP_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="inline-flex items-center justify-center gap-2 border border-[#2E5AAC] text-[#2E5AAC] bg-white px-4 py-2 rounded hover:bg-[#E8F0FC] transition-colors"
          >
            <FileSpreadsheet size={16} />
            Importer Excel
          </button>
          <Link
            to={`/gestion/complement-de-norme/${lookupType}/new`}
            className="inline-flex items-center justify-center gap-2 bg-[#2E5AAC] text-white px-4 py-2 rounded hover:bg-[#1A3A7D] transition-colors"
          >
            <Plus size={16} />
            Nouveau
          </Link>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5">
        <label className="block text-sm font-medium mb-2">Rechercher</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full border border-gray-300 rounded pl-10 pr-3 py-2 focus:ring-2 focus:ring-[#2E5AAC] focus:outline-none"
            placeholder="Code, nom, description ou parent"
          />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold">Éléments</h3>
          <span className="text-sm text-[#666666]">
            {query.trim() ? `${filteredItems.length} sur ${items.length}` : totalElements} résultat(s)
          </span>
        </div>

        {loading ? (
          <div className="p-6 text-[#666666]">Chargement...</div>
        ) : filteredItems.length === 0 ? (
          <div className="p-6 text-[#666666]">Aucun élément trouvé pour ce type.</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Nom</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Parent code</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => (
                  <tr key={item.id} className="border-t border-gray-100">
                    <td className="px-5 py-3">{item.code}</td>
                    <td className="px-5 py-3">{item.name}</td>
                    <td className="px-5 py-3 text-[#666666]">{item.description || '—'}</td>
                    <td className="px-5 py-3 text-[#666666]">{getParentDisplayValue(item)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-3">
                        <Link
                          to={`/gestion/complement-de-norme/${lookupType}/${item.id}`}
                          className="inline-flex items-center gap-1 text-[#2E5AAC]"
                        >
                          <Pencil size={14} />
                          Modifier
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 text-[#DC143C]"
                        >
                          <Trash2 size={14} />
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-gray-200">
              <p className="text-sm text-[#666666]">
                Page {currentPage} sur {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded border border-gray-300 disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded border border-gray-300 disabled:opacity-50"
                >
                  Suivant
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {showImport && (
        <LookupExcelImportModal
          currentType={lookupType}
          onClose={(refreshed) => {
            setShowImport(false);
            if (refreshed) setReloadKey((k) => k + 1);
          }}
        />
      )}
    </DashboardLayout>
  );
}