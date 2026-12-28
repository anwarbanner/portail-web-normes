const footerLinks = {
  about: {
    title: 'À propos',
    links: ['Qui sommes-nous', 'Notre mission', 'Équipe', 'Partenaires']
  },
  services: {
    title: 'Services',
    links: ['Consultation en ligne', 'Formation', 'Certification', 'Support technique']
  },
  resources: {
    title: 'Ressources',
    links: ['Documentation', 'FAQ', 'Tutoriels', 'Actualités']
  },
  contact: {
    title: 'Contact',
    links: ['Nous contacter', 'Assistance', 'Plan du site', 'Mentions légales']
  }
};

export default function Footer() {
  return (
    <footer className="bg-[#1A3A7D] text-white pt-16 pb-8">
      <div className="container mx-auto px-6">
        {/* Logo and Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Logo Column */}
          <div className="md:col-span-1">
            <p className="text-gray-300 text-sm">
             CERIMME</p>           <p className="text-gray-300 text-sm">
              Votre référence en consultation de normes professionnelles
            </p>
          </div>

          {/* Links Columns */}
          {Object.values(footerLinks).map((section, index) => (
            <div key={index}>
              <h4 className="font-semibold mb-4">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <span className="text-gray-300 text-sm">
                      {link}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Separator */}
        <div className="border-t border-white/20 mb-6"></div>

        {/* Copyright */}
        <div className="text-center text-gray-400 text-sm">
          © 2026 CERIMME. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
