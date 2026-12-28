import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Mail, Lock, User, Building2, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { AuthControllerService } from '../../admin/api/generated';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    company: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await AuthControllerService.register({
        username: formData.username,
        password: formData.password,
      });

      setSubmitted(true);
      navigate('/login');
    } catch (err: any) {
      setError(err?.body?.message || err?.message || 'Erreur lors de l inscription');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-[#E8F0FC] to-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-[#1A3A7D] mb-2">Créer un compte</h1>
            <p className="text-[#666666]">
              Rejoignez le portail CERIMME pour accéder aux normes
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-[#4A4A4A] mb-2">
                  Prénom
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                    placeholder="Jean"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="lastName" className="block text-[#4A4A4A] mb-2">
                  Nom
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                    placeholder="Dupont"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-[#4A4A4A] mb-2">
                Nom d'utilisateur
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                  placeholder="votre_identifiant"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-[#4A4A4A] mb-2">
                Adresse email professionnelle
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                  placeholder="jean.dupont@entreprise.com"
                  required
                />
              </div>
            </div>

            {/* Company */}
            <div>
              <label htmlFor="company" className="block text-[#4A4A4A] mb-2">
                Entreprise / Organisation
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                  placeholder="Nom de votre entreprise"
                  required
                />
              </div>
            </div>

            {/* Password Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-[#4A4A4A] mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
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

              <div>
                <label htmlFor="confirmPassword" className="block text-[#4A4A4A] mb-2">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-11 pr-12 py-3 border border-[#2E5AAC] rounded focus:outline-none focus:ring-2 focus:ring-[#2E5AAC]"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#2E5AAC]"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Password Requirements */}
            <div className="bg-[#E8F0FC] rounded p-4">
              <p className="text-[#4A4A4A] mb-2">Le mot de passe doit contenir :</p>
              <ul className="space-y-1 text-[#666666]">
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-[#2E5AAC]" />
                  <span>Au moins 8 caractères</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-[#2E5AAC]" />
                  <span>Une lettre majuscule et une minuscule</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-[#2E5AAC]" />
                  <span>Un chiffre</span>
                </li>
              </ul>
            </div>

            {/* Terms */}
            <div>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  className="w-4 h-4 mt-1 text-[#2E5AAC] border-gray-300 rounded focus:ring-[#2E5AAC]"
                  required
                />
                <span className="text-[#666666]">
                  J'accepte les{' '}
                  <span className="text-[#2E5AAC]">
                    Conditions d'utilisation
                  </span>{' '}
                  et la{' '}
                  <span className="text-[#2E5AAC]">
                    Politique de confidentialité
                  </span>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#DC143C] text-white py-3 rounded hover:bg-[#A00F2A] transition-colors disabled:opacity-60"
            >
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>

            {error ? (
              <p className="text-sm text-center text-red-600">
                {error}
              </p>
            ) : null}

            {submitted && (
              <p className="text-sm text-center text-[#2E5AAC]">
                Compte créé avec succès. Vous pouvez maintenant vous connecter.
              </p>
            )}

            {/* Login Link */}
            <div className="text-center">
              <p className="text-[#666666]">
                Vous avez déjà un compte ?{' '}
                <Link to="/login" className="text-[#2E5AAC] hover:text-[#1A3A7D]">
                  Se connecter
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
