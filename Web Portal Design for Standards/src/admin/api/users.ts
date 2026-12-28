import api from './axios';

export const UsersService = {
  list: (page = 0, size = 20, username?: string, role?: string) =>
    api.get('/users', { params: { page, size, username, role } }).then((r) => r.data),
  getById: (id: number) => api.get(`/users/${id}`).then((r) => r.data),
  create: (payload: any) => api.post('/users', payload).then((r) => r.data),
  update: (id: number, payload: any) => api.put(`/users/${id}`, payload).then((r) => r.data),
  delete: (id: number) => api.delete(`/users/${id}`).then((r) => r.data),
};

export default UsersService;
