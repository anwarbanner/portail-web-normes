import { useRef, useState } from 'react';
import { X, Upload, Download, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import NormesService, { type ImportResult } from '../api/normes';

const TEMPLATE_HEADERS = [
  'reference', 'publicationDate', 'titreFr', 'titreEn', 'titreDe',
  'descripteurFr', 'descripteurEn', 'documentIdentifier', 'includedInSubscription',
  'afnorIndex', 'printNumber', 'printDate', 'mandatory', 'regulationSpecifique',
  'statutCode', 'documentTypeCode', 'collectionCode', 'industrialBranchCode',
  'productFamilyCode', 'subFamilyCode', 'filter1Code',
  'icsLevel1Code', 'icsLevel2Code', 'icsLevel3Code',
];

function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS]);
  ws['!cols'] = TEMPLATE_HEADERS.map(() => ({ wch: 20 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Normes');
  XLSX.writeFile(wb, 'modele_import_normes.xlsx');
}

interface Props {
  onClose: (refreshed: boolean) => void;
}

export default function ExcelImportModal({ onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile]               = useState<File | null>(null);
  const [onDuplicate, setOnDuplicate] = useState<'SKIP' | 'UPDATE'>('SKIP');
  const [importing, setImporting]     = useState(false);
  const [result, setResult]           = useState<ImportResult | null>(null);
  const [error, setError]             = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setResult(null);
    setError(null);
  };

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await NormesService.importExcel(file, onDuplicate);
      setResult(data);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Erreur lors de l\'import');
    } finally {
      setImporting(false);
    }
  };

  const canImport = !!file && !importing && !result;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2 text-[#1A3A7D]">
            <FileSpreadsheet size={20} />
            <h3 className="font-semibold">Importer des normes depuis Excel</h3>
          </div>
          <button onClick={() => onClose(!!result)} className="p-1 hover:bg-gray-100 rounded">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 overflow-y-auto flex-1 space-y-5">
          {/* Template download */}
          <div className="flex items-center justify-between bg-[#E8F0FC] rounded-xl px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#1A3A7D]">Modèle de fichier</p>
              <p className="text-xs text-[#666]">24 colonnes — une ligne par norme</p>
            </div>
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-2 bg-white border border-[#2E5AAC] text-[#2E5AAC] px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#E8F0FC] transition-colors"
            >
              <Download size={15} /> Télécharger le modèle
            </button>
          </div>

          {/* File selector */}
          <div>
            <label className="block text-xs text-[#666] mb-1 font-medium">Fichier Excel (.xlsx) *</label>
            <div
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                file ? 'border-[#2E5AAC] bg-[#E8F0FC]/50' : 'border-gray-200 hover:border-[#2E5AAC] hover:bg-gray-50'
              }`}
            >
              <Upload size={24} className={`mx-auto mb-2 ${file ? 'text-[#2E5AAC]' : 'text-gray-400'}`} />
              {file ? (
                <p className="text-sm font-medium text-[#1A3A7D]">{file.name}</p>
              ) : (
                <p className="text-sm text-[#888]">Cliquez pour choisir un fichier .xlsx</p>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Duplicate handling */}
          <div>
            <label className="block text-xs text-[#666] mb-2 font-medium">En cas de doublon (référence existante)</label>
            <div className="flex gap-4">
              {(['SKIP', 'UPDATE'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="onDuplicate"
                    value={opt}
                    checked={onDuplicate === opt}
                    onChange={() => setOnDuplicate(opt)}
                    className="text-[#2E5AAC]"
                  />
                  <span className="text-sm text-[#4A4A4A]">
                    {opt === 'SKIP' ? 'Ignorer (SKIP)' : 'Mettre à jour (UPDATE)'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Results */}
          {result && <ImportSummary result={result} />}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 shrink-0">
          <button
            onClick={() => onClose(!!result)}
            className="px-4 py-2 text-sm rounded border border-gray-200 hover:bg-gray-50"
          >
            {result ? 'Fermer et actualiser' : 'Annuler'}
          </button>
          {!result && (
            <button
              onClick={handleImport}
              disabled={!canImport}
              className="flex items-center gap-2 px-5 py-2 text-sm rounded bg-[#2E5AAC] text-white hover:bg-[#1A3A7D] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {importing ? <><Loader2 size={15} className="animate-spin" /> Import en cours…</> : <><Upload size={15} /> Importer</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ImportSummary({ result }: { result: ImportResult }) {
  const counters = [
    { label: 'Total traités', value: result.totalRows, cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'Créées',        value: result.created,   cls: 'bg-green-50 text-green-700 border-green-200' },
    { label: 'Mises à jour', value: result.updated,   cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    { label: 'Ignorées',      value: result.skipped,   cls: 'bg-gray-50 text-gray-600 border-gray-200' },
    { label: 'Erreurs',       value: result.errors,    cls: result.errors > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-gray-50 text-gray-500 border-gray-200' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-green-700">
        <CheckCircle2 size={16} />
        <span className="text-sm font-semibold">Import terminé</span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {counters.map(c => (
          <div key={c.label} className={`rounded-xl border px-3 py-3 text-center ${c.cls}`}>
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-xs mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {result.rowErrors.length > 0 && (
        <div>
          <p className="text-xs font-medium text-red-700 mb-2">Détail des erreurs ({result.rowErrors.length} lignes)</p>
          <div className="overflow-x-auto rounded-lg border border-red-200 max-h-48 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-red-50 border-b border-red-200 sticky top-0">
                <tr>
                  <th className="text-left px-3 py-2 text-red-600 font-medium">Ligne</th>
                  <th className="text-left px-3 py-2 text-red-600 font-medium">Référence</th>
                  <th className="text-left px-3 py-2 text-red-600 font-medium">Erreur</th>
                </tr>
              </thead>
              <tbody>
                {result.rowErrors.map((e, i) => (
                  <tr key={i} className="border-b border-red-100 last:border-0">
                    <td className="px-3 py-2 text-red-700 font-mono">{e.row}</td>
                    <td className="px-3 py-2 text-red-700 font-mono">{e.reference || '—'}</td>
                    <td className="px-3 py-2 text-red-600">{e.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
