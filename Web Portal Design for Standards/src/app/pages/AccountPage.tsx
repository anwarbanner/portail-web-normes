import { Link, Navigate, useNavigate } from 'react-router';
import { UserCircle2, CalendarDays, ShieldCheck, LogOut, FileText, Shield } from 'lucide-react';
import { clearSession, getSession, isAdmin, isAuthenticated } from '../auth';

export default function AccountPage() {
  const navigate = useNavigate();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const session = getSession();

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="bg-white min-h-[calc(100vh-80px)]">
      <section className="bg-gradient-to-b from-[#E8F0FC] to-white border-b border-gray-200 py-12 px-6">
        <div className="container mx-auto max-w-5xl">
          <p className="text-[#2E5AAC] mb-2">Mon Compte</p>
          <h1 className="text-[#1A3A7D] mb-3">Espace client</h1>
          <p className="text-[#4A4A4A]">
            Bienvenue {session?.email}. 
          </p>
        </div>
      </section>

      <section className="py-10 px-6">
        <div className="container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="bg-white border border-gray-200 rounded-lg p-6">
            <UserCircle2 className="text-[#2E5AAC] mb-3" size={26} />
            <h2 className="text-[#1A3A7D] mb-2">Profil</h2>
            <p className="text-[#666666]">Email connecté: {session?.email}</p>
          </article>

          <article className="bg-white border border-gray-200 rounded-lg p-6">
            <CalendarDays className="text-[#2E5AAC] mb-3" size={26} />
            <h2 className="text-[#1A3A7D] mb-2">Session</h2>
            <p className="text-[#666666]">Dernière connexion enregistrée côté frontend.</p>
          </article>

          <article className="bg-white border border-gray-200 rounded-lg p-6">
            <ShieldCheck className="text-[#2E5AAC] mb-3" size={26} />
            <h2 className="text-[#1A3A7D] mb-2">Abonnement</h2>
            <p className="text-[#666666]">Consultez et choisissez votre offre selon vos besoins.</p>
          </article>
        </div>

        <div className="container mx-auto max-w-5xl mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            to="/abonnements"
            className="inline-flex items-center justify-center gap-2 bg-[#2E5AAC] text-white px-6 py-3 rounded hover:bg-[#1A3A7D] transition-colors"
          >
            <FileText size={18} />
            Voir les packs d'abonnement
          </Link>
          {isAdmin() && (
            <Link
              to="/gestion"
              className="inline-flex items-center justify-center gap-2 bg-[#1A3A7D] text-white px-6 py-3 rounded hover:bg-[#122a5a] transition-colors"
            >
              <Shield size={18} />
              Accéder à l'espace admin
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 border border-[#2E5AAC] text-[#2E5AAC] px-6 py-3 rounded hover:bg-[#E8F0FC] transition-colors"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </section>
    </div>
  );
}
