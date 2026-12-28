import api from './axios';
import type { Norme } from '../types';

export const StandardsService = {
  list: (params: Record<string, any>) => api.get('/standards', { params }),
  get: (id: string) => api.get(`/standards/${id}`),
  create: (payload: Norme) => api.post('/standards', payload),
  update: (id: string, payload: Norme) => api.put(`/standards/${id}`, payload),
  patch: (id: string, payload: Partial<Norme>) => api.patch(`/standards/${id}`, payload),
  remove: (id: string) => api.delete(`/standards/${id}`),
  preview: (id: string) => api.get(`/standards/${id}/preview`),
  download: (id: string) => api.get(`/standards/${id}/download`, { responseType: 'blob' }),
};
