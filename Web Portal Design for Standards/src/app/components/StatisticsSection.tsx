import { FileText, Layers, RefreshCw, Users } from 'lucide-react';

const stats = [
  { icon: FileText,  value: '3 660',  label: 'Normes disponibles',  color: '#2E5AAC', bg: '#EEF4FF' },
  { icon: Layers,    value: '42',     label: 'Domaines couverts',   color: '#059669', bg: '#ECFDF5' },
  { icon: RefreshCw, value: '156',    label: 'Mises à jour / mois', color: '#D97706', bg: '#FFFBEB' },
  { icon: Users,     value: '12 450', label: 'Utilisateurs actifs', color: '#7C3AED', bg: '#F5F3FF' },
];

export default function StatisticsSection() {
  return (
    <section className="bg-white py-16 border-b border-gray-100">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className="animate-fade-up group flex flex-col items-center text-center px-4 py-8 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-lg transition-all duration-300"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div
                  className="mb-4 p-3.5 rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{ background: s.bg }}
                >
                  <Icon size={22} style={{ color: s.color }} />
                </div>
                <div
                  className="text-3xl md:text-4xl font-extrabold mb-1 tabular-nums"
                  style={{ color: s.color }}
                >
                  {s.value}
                </div>
                <div className="text-[#666] text-sm font-medium">{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
