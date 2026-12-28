import { useState } from 'react';
import { UserPlus, ShieldCheck, Ban, Search, Mail } from 'lucide-react';
import AdminShell from '../components/AdminShell';

const initialUsers = [
  { name: 'Youssef El Amrani', email: 'youssef@cerimme.ma', role: 'Client', status: 'Actif' },
  { name: 'Sara Benali', email: 'sara@industry.ma', role: 'Client', status: 'Actif' },
  { name: 'Admin CERIMME', email: 'admin@cerimme.ma', role: 'Admin', status: 'Actif' },
  { name: 'Omar Idrissi', email: 'omar@atelier.ma', role: 'Client', status: 'Suspendu' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Client' | 'Admin'>('Client');
  const [status, setStatus] = useState<'Actif' | 'Suspendu'>('Actif');
  const [notice, setNotice] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail) return;

    setUsers((prev) => [{ name: name.trim(), email: cleanEmail, role, status }, ...prev]);
    setName('');
    setEmail('');
    setRole('Client');
    setStatus('Actif');
    setNotice('Utilisateur ajouté (mode présentation).');
  };

  const toggleStatus = (targetEmail: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.email === targetEmail
          ? { ...user, status: user.status === 'Actif' ? 'Suspendu' : 'Actif' }
          : user,
      ),
    );
    setNotice('Statut utilisateur mis à jour (mode présentation).');
  };

  const toggleRole = (targetEmail: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.email === targetEmail
          ? { ...user, role: user.role === 'Client' ? 'Admin' : 'Client' }
          : user,
      ),
    );
    setNotice('Rôle utilisateur mis à jour (mode présentation).');
  };

  return (
    <AdminShell title="Gestion des utilisateurs" subtitle="Vue de gestion en mode présentation.">
      <section>
        <form onSubmit={handleAddUser} className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom complet"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="border border-gray-300 rounded px-3 py-2"
              required
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'Client' | 'Admin')}
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="Client">Client</option>
              <option value="Admin">Admin</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Actif' | 'Suspendu')}
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="Actif">Actif</option>
              <option value="Suspendu">Suspendu</option>
            </select>
            <button type="submit" className="bg-[#2E5AAC] text-white rounded px-4 py-2 hover:bg-[#1A3A7D]">
              Ajouter
            </button>
          </div>
          {notice && <p className="text-sm text-[#2E5AAC] mt-3">{notice}</p>}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="border border-gray-200 rounded-lg p-4"><UserPlus className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Nouveaux</p><p className="text-[#1A3A7D]">24</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><ShieldCheck className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Admins</p><p className="text-[#1A3A7D]">3</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Ban className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Suspendus</p><p className="text-[#1A3A7D]">5</p></div>
          <div className="border border-gray-200 rounded-lg p-4"><Search className="text-[#2E5AAC] mb-2" size={20} /><p className="text-[#666666] text-sm">Total</p><p className="text-[#1A3A7D]">132</p></div>
        </div>

        <div className="border border-gray-200 bg-white rounded-lg overflow-hidden">
          <div className="grid grid-cols-12 bg-[#F8FAFD] px-4 py-3 text-[#4A4A4A] text-sm border-b border-gray-200">
            <div className="col-span-4">Utilisateur</div>
            <div className="col-span-4">Email</div>
            <div className="col-span-2">Rôle</div>
            <div className="col-span-2">Statut</div>
          </div>
          {users.map((user) => (
            <div key={user.email} className="grid grid-cols-12 px-4 py-3 border-b border-gray-100 last:border-b-0">
              <div className="col-span-4 text-[#1A3A7D]">{user.name}</div>
              <div className="col-span-4 text-[#666666] flex items-center gap-2"><Mail size={14} />{user.email}</div>
              <div className="col-span-2 text-[#4A4A4A]">
                <button className="hover:text-[#2E5AAC]" onClick={() => toggleRole(user.email)}>{user.role}</button>
              </div>
              <div className="col-span-2">
                <button
                  className={`px-2 py-1 rounded-full text-xs ${user.status === 'Actif' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}
                  onClick={() => toggleStatus(user.email)}
                >
                  {user.status}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
