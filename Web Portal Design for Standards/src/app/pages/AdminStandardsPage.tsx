import { useState } from 'react';
import { FileText, Upload, Pencil, Archive, CheckCircle2 } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const initialStandards = [
  { ref: 'CERIMME-9001', title: 'Aciers de construction', status: 'Publiée', category: 'Métallurgique' },
  { ref: 'CERIMME-22000', title: 'Roulements à billes', status: 'En révision', category: 'Mécanique' },
  { ref: 'CERIMME-13485', title: 'Transformateurs électriques', status: 'Projet', category: 'Électrique' },
];

export default function AdminStandardsPage() {
  const [standards, setStandards] = useState(initialStandards);
  const [ref, setRef] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Métallurgique');
  const [status, setStatus] = useState('Projet');
  const [notice, setNotice] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim() || !title.trim()) return;

    setStandards((prev) => [{ ref: ref.trim(), title: title.trim(), category, status }, ...prev]);
    setRef('');
    setTitle('');
    setCategory('Métallurgique');
    setStatus('Projet');
    setNotice('Norme ajoutée (mode présentation).');
  };

  const nextStatus = (current: string) => {
    if (current === 'Projet') return 'En révision';
    if (current === 'En révision') return 'Publiée';
    return 'Projet';
  };

  const cycleStatus = (targetRef: string) => {
    setStandards((prev) =>
      prev.map((item) =>
        item.ref === targetRef ? { ...item, status: nextStatus(item.status) } : item,
      ),
    );
    setNotice('Statut norme mis à jour (mode présentation).');
  };

  return (
    <AdminShell
      title="Gestion des normes"
      subtitle="Pilotage du cycle de vie des normes (mode présentation)."
    >
      <section>
        <form onSubmit={handleCreate} className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="Référence (ex: CERIMME-50002)"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de la norme"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-300 rounded px-3 py-2">
              <option>Métallurgique</option>
              <option>Mécanique</option>
              <option>Électrique</option>
              <option>Électronique</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-300 rounded px-3 py-2">
              <option>Projet</option>
              <option>En révision</option>
              <option>Publiée</option>
            </select>
            <button type="submit" className="bg-[#2E5AAC] text-white rounded px-4 py-2 hover:bg-[#1A3A7D]">Ajouter</button>
          </div>
          {notice && <p className="text-sm text-[#2E5AAC] mt-3">{notice}</p>}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="border border-gray-200 rounded-lg p-4"><Upload className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Nouvelles</p><p className="text-[#1A3A7D]">12</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Pencil className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">En édition</p><p className="text-[#1A3A7D]">8</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><CheckCircle2 className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Publiées</p><p className="text-[#1A3A7D]">246</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Archive className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Archivées</p><p className="text-[#1A3A7D]">39</p></div>
        </div>

        <div className="space-y-3">
          {standards.map((item) => (
            <article key={item.ref} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="text-[#2E5AAC]">{item.ref}</p>
                <h2 className="text-[#1A3A7D]">{item.title}</h2>
                <p className="text-[#666666] text-sm">Catégorie: {item.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-[#E8F0FC] text-[#2E5AAC] rounded-full text-xs">{item.status}</span>
                <button
                  className="border border-[#2E5AAC] text-[#2E5AAC] px-3 py-1.5 rounded hover:bg-[#E8F0FC]"
                  onClick={() => cycleStatus(item.ref)}
                >
                  Changer statut
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
