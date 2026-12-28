import { useState } from 'react';
import { CreditCard, CircleDollarSign, Clock3, AlertTriangle } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const initialSubscriptions = [
  { company: 'Atlas Industrie', pack: 'Professionnel', status: 'Actif', renewal: '2026-05-12' },
  { company: 'MecaPro', pack: 'Essentiel', status: 'Actif', renewal: '2026-04-20' },
  { company: 'Elec Maroc', pack: 'Entreprise', status: 'En attente', renewal: '2026-04-15' },
  { company: 'TechnoLab', pack: 'Professionnel', status: 'Expiré', renewal: '2026-03-30' },
];

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [company, setCompany] = useState('');
  const [pack, setPack] = useState('Essentiel');
  const [status, setStatus] = useState('Actif');
  const [renewal, setRenewal] = useState('2026-12-31');
  const [notice, setNotice] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    setSubscriptions((prev) => [{ company: company.trim(), pack, status, renewal }, ...prev]);
    setCompany('');
    setPack('Essentiel');
    setStatus('Actif');
    setRenewal('2026-12-31');
    setNotice('Abonnement ajouté (mode présentation).');
  };

  const cycleSubscriptionStatus = (targetCompany: string) => {
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.company !== targetCompany) return item;
        if (item.status === 'Actif') return { ...item, status: 'En attente' };
        if (item.status === 'En attente') return { ...item, status: 'Expiré' };
        return { ...item, status: 'Actif' };
      }),
    );
    setNotice('Statut abonnement mis à jour (mode présentation).');
  };

  return (
    <AdminShell
      title="Gestion des abonnements"
      subtitle="Suivi des packs clients et statuts de renouvellement."
    >
      <section>
        <form onSubmit={handleCreate} className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Entreprise"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <select value={pack} onChange={(e) => setPack(e.target.value)} className="border border-gray-300 rounded px-3 py-2">
              <option>Essentiel</option>
              <option>Professionnel</option>
              <option>Entreprise</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-300 rounded px-3 py-2">
              <option>Actif</option>
              <option>En attente</option>
              <option>Expiré</option>
            </select>
            <input type="date" value={renewal} onChange={(e) => setRenewal(e.target.value)} className="border border-gray-300 rounded px-3 py-2" />
            <button type="submit" className="bg-[#2E5AAC] text-white rounded px-4 py-2 hover:bg-[#1A3A7D]">Ajouter</button>
          </div>
          {notice && <p className="text-sm text-[#2E5AAC] mt-3">{notice}</p>}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="border border-gray-200 rounded-lg p-4"><CreditCard className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Abonnements</p><p className="text-[#1A3A7D]">84</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><CircleDollarSign className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Revenus mensuels</p><p className="text-[#1A3A7D]">48 900 MAD DH</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Clock3 className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Renouvellements (7j)</p><p className="text-[#1A3A7D]">11</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><AlertTriangle className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Impayés</p><p className="text-[#1A3A7D]">3</p></div>
        </div>

        <div className="border border-gray-200 bg-white rounded-lg overflow-hidden">
          <div className="grid grid-cols-12 bg-[#F8FAFD] px-4 py-3 text-[#4A4A4A] text-sm border-b border-gray-200">
            <div className="col-span-4">Entreprise</div>
            <div className="col-span-3">Pack</div>
            <div className="col-span-2">Statut</div>
            <div className="col-span-3">Renouvellement</div>
          </div>
          {subscriptions.map((item) => (
            <div key={item.company} className="grid grid-cols-12 px-4 py-3 border-b border-gray-100 last:border-b-0">
              <div className="col-span-4 text-[#1A3A7D]">{item.company}</div>
              <div className="col-span-3 text-[#4A4A4A]">{item.pack}</div>
              <div className="col-span-2">
                <button
                  className={`px-2 py-1 rounded-full text-xs ${item.status === 'Actif' ? 'bg-green-100 text-green-700' : item.status === 'En attente' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}
                  onClick={() => cycleSubscriptionStatus(item.company)}
                >
                  {item.status}
                </button>
              </div>
              <div className="col-span-3 text-[#666666]">{item.renewal}</div>
            </div>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
