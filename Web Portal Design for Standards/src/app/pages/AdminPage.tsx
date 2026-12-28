import { Link } from 'react-router';
import { Users, FileText, Layers, CreditCard, Activity, ArrowRight } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const adminModules = [
  {
    icon: Users,
    title: 'Gestion des utilisateurs',
    description: 'Créer, activer, suspendre et gérer les rôles des comptes.',
    to: '/admin/utilisateurs',
  },
  {
    icon: FileText,
    title: 'Gestion des normes',
    description: 'Ajouter, modifier, publier ou archiver les normes.',
    to: '/admin/normes',
  },
  {
    icon: Layers,
    title: 'Gestion des catégories',
    description: 'Structurer les familles de normes et leurs métadonnées.',
    to: '/admin/categories',
  },
  {
    icon: CreditCard,
    title: 'Gestion des abonnements',
    description: 'Suivre les packs, renouvellements et statuts de paiement.',
    to: '/admin/abonnements',
  },
  {
    icon: Activity,
    title: 'Statistiques globales',
    description: 'Visualiser consultations, téléchargements et activité globale.',
    to: '/admin/statistiques',
  },
];

export default function AdminPage() {
  return (
    <AdminShell
      title="Espace Admin"
      subtitle="Zone de pilotage en mode présentation."
    >
      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {adminModules.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.title}
                to={module.to}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:border-[#2E5AAC] hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded bg-[#E8F0FC] flex items-center justify-center mb-4">
                  <Icon className="text-[#2E5AAC]" size={22} />
                </div>
                <h2 className="text-[#1A3A7D] text-xl mb-2">{module.title}</h2>
                <p className="text-[#666666]">{module.description}</p>
                <span className="inline-flex items-center gap-2 mt-4 text-[#2E5AAC]">
                  Ouvrir
                  <ArrowRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </AdminShell>
  );
}
