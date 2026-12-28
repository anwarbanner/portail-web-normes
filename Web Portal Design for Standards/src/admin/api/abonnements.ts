import api from './axios';

export type AbonnementAdminResponse = {
  id: number;
  userId: number;
  username: string;
  planId: number;
  planNom: string;
  dateDebut: string;
  dateFin: string;
  statut: 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  consultationsRestantes: number | null;
  illimite: boolean;
  actif: boolean;
  createdAt?: string;
};

export type AbonnementRequest = {
  userId: number;
  planId: number;
  dateDebut: string;
};

export type AbonnementUpdateRequest = {
  dateFin?: string;
  consultationsRestantes?: number | null;
  statut?: 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
};

export type AbonnementsPage = {
  content: AbonnementAdminResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
};

export const AbonnementsAdminService = {
  list: (params: { page?: number; size?: number; statut?: string; username?: string }) => {
    const p = new URLSearchParams();
    p.set('page', String(params.page ?? 0));
    p.set('size', String(params.size ?? 20));
    if (params.statut)   p.set('statut',   params.statut);
    if (params.username) p.set('username', params.username);
    return api.get<AbonnementsPage>(`/admin/abonnements?${p.toString()}`).then(r => r.data);
  },
  getById: (id: number) =>
    api.get<AbonnementAdminResponse>(`/admin/abonnements/${id}`).then(r => r.data),
  create: (data: AbonnementRequest) =>
    api.post<AbonnementAdminResponse>('/admin/abonnements', data).then(r => r.data),
  update: (id: number, data: AbonnementUpdateRequest) =>
    api.put<AbonnementAdminResponse>(`/admin/abonnements/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/admin/abonnements/${id}`),
};

export default AbonnementsAdminService;
