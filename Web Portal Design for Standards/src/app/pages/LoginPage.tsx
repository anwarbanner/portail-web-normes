import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { AuthControllerService } from '../../admin/api/generated';
import { resolveSessionRole, saveSession } from '../auth';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await AuthControllerService.login({ username, password });
      const accessToken = response?.accessToken ?? '';

      const role = resolveSessionRole(accessToken, username);
      saveSession(username, role, accessToken);

      if (role === 'admin') {
        localStorage.setItem(
          'adm_session',
          JSON.stringify({ token: accessToken, email: username, role: 'ADMIN' })
        );
        navigate(nextPath && nextPath.startsWith('/') ? nextPath : '/gestion');
      } else {
        localStorage.removeItem('adm_session');
        navigate(nextPath && nextPath.startsWith('/') ? nextPath : '/compte');
      }
    } catch (err: any) {
      setError(err?.body?.message || err?.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-[#E8F0FC] to-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-[#1A3A7D] mb-2">Connexion</h1>
            <p className="text-[#666666]">
              Accédez à votre espace personnel
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="username" className="block text-[#4A4A4A] mb-2">
                  Nom d'utilisateur
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                    placeholder="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-[#4A4A4A] mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#2E5AAC]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-[#2E5AAC] border-gray-300 rounded focus:ring-[#2E5AAC]"
                />
                <span className="ml-2 text-[#666666]">Se souvenir de moi</span>
              </label>
              <span className="text-[#2E5AAC]">
                Mot de passe oublié ?
              </span>
            </div>

            {/* role determined from token after login */}

            {error ? (
              <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            ) : null}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2E5AAC] text-white py-3 rounded hover:bg-[#1A3A7D] transition-colors disabled:opacity-60"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-[#666666]">ou</span>
              </div>
            </div>

            {/* Register Link */}
            <div className="text-center">
              <p className="text-[#666666]">
                Vous n'avez pas de compte ?{' '}
                <Link to="/register" className="text-[#DC143C] hover:text-[#A00F2A]">
                  Créer un compte
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center text-[#666666]">
          <p>
            En vous connectant, vous acceptez nos{' '}
            <span className="text-[#2E5AAC]">
              Conditions d'utilisation
            </span>{' '}
            et notre{' '}
            <span className="text-[#2E5AAC]">
              Politique de confidentialité
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
