import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import DashboardLayout from '../components/DashboardLayout';
import UsersService from '../api/users';
import { toast } from '../utils/toast';

type UserRequest = { username: string; password?: string; role: string };

export default function UserForm() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<UserRequest>({ defaultValues: { username: '', password: '', role: 'ROLE_USER' } });

  useEffect(() => {
    if (!id || id === 'new') return;
    UsersService.getById(Number(id))
      .then((u) => reset({ username: u.username, role: u.role }))
      .catch((e) => toast.error(e?.message || 'Impossible de charger l utilisateur'));
  }, [id, reset]);

  const onSubmit = async (values: UserRequest) => {
    try {
      if (id && id !== 'new') {
        const payload: any = { username: values.username, role: values.role };
        if (values.password) payload.password = values.password;
        await UsersService.update(Number(id), payload);
        toast.success('Utilisateur mis à jour');
      } else {
        await UsersService.create(values);
        toast.success('Utilisateur créé');
      }
      navigate('/gestion/utilisateurs');
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Erreur lors de l enregistrement';
      toast.error(msg);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <p className="text-sm text-[#2E5AAC] mb-1">Gestion des utilisateurs</p>
        <h2 className="text-2xl font-semibold">{id && id !== 'new' ? 'Modifier' : 'Créer'} un utilisateur</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white border border-gray-200 rounded-lg p-6 space-y-5 w-full max-w-lg">
        <div>
          <label className="block text-sm font-medium mb-1">Username *</label>
          <input {...register('username', { required: true, minLength: 3, maxLength: 50 })} className="w-full border px-3 py-2 rounded" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password {id && id !== 'new' ? '(laisser vide pour conserver)' : '*'}</label>
          <input type="password" {...register('password', { minLength: id && id !== 'new' ? 0 : 6 })} className="w-full border px-3 py-2 rounded" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Role *</label>
          <select {...register('role', { required: true })} className="w-full border px-3 py-2 rounded">
            <option value="ROLE_USER">ROLE_USER</option>
            <option value="ROLE_ADMIN">ROLE_ADMIN</option>
          </select>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="bg-[#2E5AAC] text-white px-4 py-2 rounded">{isSubmitting ? 'Enregistrement...' : 'Enregistrer'}</button>
          <button type="button" onClick={() => navigate('/gestion/utilisateurs')} className="border px-4 py-2 rounded">Annuler</button>
        </div>
      </form>
    </DashboardLayout>
  );
}
