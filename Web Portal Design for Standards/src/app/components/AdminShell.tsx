import { Link, NavLink, Navigate } from 'react-router';
import { Activity, CreditCard, FileText, Layers, Shield, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { isAdmin } from '../auth';

type AdminShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

const adminNav = [
  { to: '/gestion', label: 'Dashboard', icon: Shield },
  { to: '/gestion/utilisateurs', label: 'Utilisateurs', icon: Users },
  { to: '/gestion/normes', label: 'Normes', icon: FileText },
  { to: '/gestion/categories', label: 'Catégories', icon: Layers },
  { to: '/gestion/abonnements', label: 'Abonnements', icon: CreditCard },
  { to: '/gestion/statistiques', label: 'Statistiques', icon: Activity },
];

export default function AdminShell({ title, subtitle, children }: AdminShellProps) {
  if (!isAdmin()) {
    return <Navigate to="/compte" replace />;
  }

  return (
    <div className="bg-[#F8FAFD] min-h-[calc(100vh-80px)]">
      <div className="max-w-[1400px] mx-auto px-4 py-6 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6">
          <aside className="bg-white border border-gray-200 rounded-lg p-4 h-fit lg:sticky lg:top-24">
            <Link to="/gestion" className="block mb-4 pb-4 border-b border-gray-200">
              <p className="text-[#2E5AAC] text-sm">Administration CERIMME</p>
              <p className="text-[#1A3A7D]">Espace Admin</p>
            </Link>

            <nav className="space-y-1">
              {adminNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded transition-colors ${
                        isActive
                          ? 'bg-[#E8F0FC] text-[#1A3A7D]'
                          : 'text-[#4A4A4A] hover:bg-gray-100'
                      }`
                    }
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>

          <main>
            <section className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
              <p className="text-[#2E5AAC] mb-1">Administration</p>
              <h1 className="text-[#1A3A7D] mb-2">{title}</h1>
              <p className="text-[#4A4A4A]">{subtitle}</p>
            </section>

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
