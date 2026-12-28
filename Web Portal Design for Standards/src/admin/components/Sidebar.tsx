import { Link, useLocation } from 'react-router';
import {
  Home, FileText, Layers, Users, CreditCard, CalendarCheck, Banknote,
} from 'lucide-react';

const NAV = [
  { to: '/gestion',                         icon: Home,          label: 'Dashboard' },
  { to: '/gestion/normes',                  icon: FileText,      label: 'Normes' },
  { to: '/gestion/complement-de-norme/STATUT', icon: Layers,     label: 'Compléments' },
  { to: '/gestion/utilisateurs',            icon: Users,         label: 'Utilisateurs' },
  { to: '/gestion/plans',                   icon: CreditCard,    label: 'Plans' },
  { to: '/gestion/abonnements',             icon: CalendarCheck, label: 'Abonnements' },
  { to: '/gestion/paiements',               icon: Banknote,      label: 'Paiements' },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  const isActive = (to: string) =>
    to === '/gestion' ? pathname === '/gestion' || pathname === '/gestion/dashboard' : pathname.startsWith(to);

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-5 border-b border-gray-100">
        <Link to="/gestion" className="text-lg font-bold text-[#1A3A7D]">Gestion</Link>
        <p className="text-xs text-[#999] mt-0.5">Portail CERIMME</p>
      </div>

      <nav className="p-3 flex-1 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive(to)
                ? 'bg-[#E8F0FC] text-[#2E5AAC] font-semibold'
                : 'text-[#4A4A4A] hover:bg-gray-100'
            }`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <Link to="/" className="text-xs text-[#999] hover:text-[#2E5AAC] transition-colors">
          ← Retour au site
        </Link>
      </div>
    </aside>
  );
}
