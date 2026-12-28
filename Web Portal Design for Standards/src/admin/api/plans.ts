import api from './axios';

export type PlanResponse = {
  id: number;
  nom: string;
  description: string;
  prix: number;
  dureeMois: number;
  nombreConsultations: number | null;
  illimite: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type PlanRequest = {
  nom: string;
  description: string;
  prix: number;
  dureeMois: number;
  nombreConsultations: number | null;
  illimite: boolean;
};

export const PlansAdminService = {
  list:   ()                           => api.get<PlanResponse[]>('/admin/plans').then(r => r.data),
  getById:(id: number)                 => api.get<PlanResponse>(`/admin/plans/${id}`).then(r => r.data),
  create: (data: PlanRequest)          => api.post<PlanResponse>('/admin/plans', data).then(r => r.data),
  update: (id: number, data: PlanRequest) => api.put<PlanResponse>(`/admin/plans/${id}`, data).then(r => r.data),
  delete: (id: number)                 => api.delete(`/admin/plans/${id}`),
};

export default PlansAdminService;
