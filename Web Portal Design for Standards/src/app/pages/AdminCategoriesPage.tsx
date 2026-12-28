import { useState } from 'react';
import { Layers, Plus, GitBranch } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const initialCategories = [
  { name: 'Industries Métallurgiques', standards: 1250, status: 'Active' },
  { name: 'Industries Mécaniques', standards: 850, status: 'Active' },
  { name: 'Industries Électriques', standards: 620, status: 'Active' },
  { name: 'Industries Électroniques', standards: 940, status: 'Active' },
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState('');
  const [standards, setStandards] = useState('0');
  const [notice, setNotice] = useState('');

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCategories((prev) => [
      { name: name.trim(), standards: Number(standards) || 0, status: 'Active' },
      ...prev,
    ]);
    setName('');
    setStandards('0');
    setNotice('Catégorie ajoutée (mode présentation).');
  };

  const incrementStandards = (targetName: string) => {
    setCategories((prev) =>
      prev.map((category) =>
        category.name === targetName
          ? { ...category, standards: category.standards + 1 }
          : category,
      ),
    );
    setNotice('Volume de normes mis à jour (mode présentation).');
  };

  return (
    <AdminShell
      title="Gestion des catégories"
      subtitle="Organisation des catégories de normes et de leur structure."
    >
      <section>
        <form onSubmit={handleCreateCategory} className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom de la catégorie"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <input
              type="number"
              min="0"
              value={standards}
              onChange={(e) => setStandards(e.target.value)}
              placeholder="Nombre de normes"
              className="border border-gray-300 rounded px-3 py-2"
            />
            <button className="inline-flex items-center justify-center gap-2 bg-[#2E5AAC] text-white px-4 py-2 rounded hover:bg-[#1A3A7D]">
              <Plus size={16} />
              Nouvelle catégorie
            </button>
          </div>
          {notice && <p className="text-sm text-[#2E5AAC] mt-3">{notice}</p>}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((category) => (
            <article key={category.name} className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[#1A3A7D] text-xl">{category.name}</h2>
                  <p className="text-[#666666] text-sm">{category.standards} normes</p>
                </div>
                <Layers className="text-[#2E5AAC]" size={20} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">{category.status}</span>
                <button className="inline-flex items-center gap-2 border border-[#2E5AAC] text-[#2E5AAC] px-3 py-1.5 rounded hover:bg-[#E8F0FC]">
                  <GitBranch size={15} />
                  Gérer
                </button>
                <button
                  className="inline-flex items-center gap-2 border border-[#2E5AAC] text-[#2E5AAC] px-3 py-1.5 rounded hover:bg-[#E8F0FC]"
                  onClick={() => incrementStandards(category.name)}
                >
                  +1 norme
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
