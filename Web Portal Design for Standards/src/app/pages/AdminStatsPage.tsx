import { useState } from 'react';
import { Activity, Download, Users, FileText, TrendingUp } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const initialTopStandards = [
  { ref: 'CERIMME-9001', views: 342, downloads: 148 },
  { ref: 'CERIMME-45001', views: 287, downloads: 102 },
  { ref: 'CERIMME-22000', views: 251, downloads: 96 },
];

export default function AdminStatsPage() {
  const [topStandards, setTopStandards] = useState(initialTopStandards);
  const [growth, setGrowth] = useState('+12.4%');
  const [sessions, setSessions] = useState('386');
  const [ref, setRef] = useState('');
  const [views, setViews] = useState('0');
  const [downloads, setDownloads] = useState('0');
  const [notice, setNotice] = useState('');

  const handleKpiUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('Indicateurs mis à jour (mode présentation).');
  };

  const handleAddTopStandard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim()) return;
    setTopStandards((prev) => [
      { ref: ref.trim(), views: Number(views) || 0, downloads: Number(downloads) || 0 },
      ...prev,
    ]);
    setRef('');
    setViews('0');
    setDownloads('0');
    setNotice('Entrée statistiques ajoutée (mode présentation).');
  };

  return (
    <AdminShell title="Statistiques globales" subtitle="Vue d activité globale de la plateforme (présentation).">
      <section>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
          <form onSubmit={handleKpiUpdate} className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-[#1A3A7D] mb-3">Mise à jour KPI</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={growth} onChange={(e) => setGrowth(e.target.value)} className="border border-gray-300 rounded px-3 py-2" placeholder="Croissance" />
              <input value={sessions} onChange={(e) => setSessions(e.target.value)} className="border border-gray-300 rounded px-3 py-2" placeholder="Sessions" />
            </div>
            <button type="submit" className="mt-3 bg-[#2E5AAC] text-white rounded px-4 py-2 hover:bg-[#1A3A7D]">Appliquer</button>
          </form>

          <form onSubmit={handleAddTopStandard} className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-[#1A3A7D] mb-3">Ajouter une norme au classement</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input value={ref} onChange={(e) => setRef(e.target.value)} className="border border-gray-300 rounded px-3 py-2" placeholder="Référence" required />
              <input type="number" min="0" value={views} onChange={(e) => setViews(e.target.value)} className="border border-gray-300 rounded px-3 py-2" placeholder="Consultations" />
              <input type="number" min="0" value={downloads} onChange={(e) => setDownloads(e.target.value)} className="border border-gray-300 rounded px-3 py-2" placeholder="Téléchargements" />
            </div>
            <button type="submit" className="mt-3 bg-[#2E5AAC] text-white rounded px-4 py-2 hover:bg-[#1A3A7D]">Ajouter</button>
          </form>
        </div>
        {notice && <p className="text-sm text-[#2E5AAC] mb-4">{notice}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
          <div className="border border-gray-200 rounded-lg p-4"><Users className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Utilisateurs actifs</p><p className="text-[#1A3A7D]">1 248</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><FileText className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Normes consultées</p><p className="text-[#1A3A7D]">4 621</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Download className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Téléchargements</p><p className="text-[#1A3A7D]">1 338</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><TrendingUp className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Croissance mensuelle</p><p className="text-[#1A3A7D]">{growth}</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Activity className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Sessions aujourd hui</p><p className="text-[#1A3A7D]">{sessions}</p></div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-[#1A3A7D] text-xl mb-4">Top normes consultées</h2>
          <div className="space-y-3">
            {topStandards.map((item) => (
              <div key={item.ref} className="flex items-center justify-between border border-gray-100 rounded px-4 py-3">
                <p className="text-[#1A3A7D]">{item.ref}</p>
                <div className="text-sm text-[#666666] flex items-center gap-5">
                  <span>Consultations: {item.views}</span>
                  <span>Téléchargements: {item.downloads}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
