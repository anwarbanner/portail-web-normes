import { Link } from 'react-router';
import { Check, Crown, Building2, Briefcase } from 'lucide-react';

const plans = [
  {
    name: 'Essentiel',
    price: '49 MAD DH',
    period: '/mois',
    icon: Briefcase,
    description: 'Pour les consultants et petites structures qui veulent acceder rapidement aux normes de base.',
    features: [
      'Acces au catalogue general',
      'Recherche simple des normes',
      'Jusqu a 20 consultations par mois',
      'Support email standard',
    ],
    highlighted: false,
  },
  {
    name: 'Professionnel',
    price: '129 MAD DH',
    period: '/mois',
    icon: Crown,
    description: 'Le meilleur choix pour les equipes techniques avec besoin regulier de consultation.',
    features: [
      'Acces complet aux categories',
      'Recherche avancee multi-criteres',
      'Consultations illimitees',
      'Alertes de mises a jour',
      'Support prioritaire',
    ],
    highlighted: true,
  },
  {
    name: 'Entreprise',
    price: 'Sur devis',
    period: '',
    icon: Building2,
    description: 'Pour les organisations avec plusieurs utilisateurs et besoins de gouvernance.',
    features: [
      'Comptes multi-utilisateurs',
      'Gestion des droits et roles',
      'Tableau de bord de consommation',
      'Accompagnement dedie',
      'SLA et onboarding personnalise',
    ],
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="bg-white min-h-[calc(100vh-80px)]">
      <section className="bg-gradient-to-b from-[#E8F0FC] to-white border-b border-gray-200 py-14 px-6">
        <div className="container mx-auto max-w-6xl text-center">
          <p className="text-[#2E5AAC] mb-2">Abonnements CERIMME</p>
          <h1 className="text-[#1A3A7D] mb-4">Tarifs d abonnement</h1>
          <p className="text-[#4A4A4A] max-w-3xl mx-auto">
            Choisissez le pack le plus adapte a votre activite. Cette section est en mode presentation.
          </p>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="container mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <article
                key={plan.name}
                className={`rounded-lg border p-6 ${
                  plan.highlighted
                    ? 'border-[#2E5AAC] shadow-[0_10px_30px_rgba(46,90,172,0.15)]'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded bg-[#E8F0FC] flex items-center justify-center">
                    <Icon className="text-[#2E5AAC]" size={20} />
                  </div>
                  {plan.highlighted && (
                    <span className="text-xs bg-[#2E5AAC] text-white px-2 py-1 rounded-full">
                      Recommande
                    </span>
                  )}
                </div>

                <h2 className="text-[#1A3A7D] text-2xl mb-1">{plan.name}</h2>
                <p className="text-[#666666] mb-4 min-h-12">{plan.description}</p>

                <div className="mb-5">
                  <span className="text-3xl text-[#1A3A7D]">{plan.price}</span>
                  <span className="text-[#666666] ml-1">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[#4A4A4A]">
                      <Check size={18} className="text-[#2E5AAC] mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/register"
                  className={`block text-center rounded px-4 py-2.5 transition-colors ${
                    plan.highlighted
                      ? 'bg-[#2E5AAC] text-white hover:bg-[#1A3A7D]'
                      : 'border border-[#2E5AAC] text-[#2E5AAC] hover:bg-[#E8F0FC]'
                  }`}
                >
                  Choisir ce pack
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
