import { Link } from 'react-router';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-[#E8F0FC] to-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <AlertCircle size={80} className="text-[#DC143C] mx-auto mb-6" />
        <h1 className="text-[#1A3A7D] mb-4">Page non trouvée</h1>
        <p className="text-[#666666] mb-8">
          Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#2E5AAC] text-white px-6 py-3 rounded hover:bg-[#1A3A7D] transition-colors"
        >
          <Home size={20} />
          <span>Retour à l'accueil</span>
        </Link>
      </div>
    </div>
  );
}
