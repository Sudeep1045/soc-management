import { api } from './client'

export const ticketsApi = {
  list: (params) => api.get('/tickets', { params }),
  get:    (id)       => api.get(`/tickets/${id}`),
  create: (data)     => api.post('/tickets', data),
  update: (id, data) => api.patch(`/tickets/${id}`, data),
  delete: (id)       => api.delete(`/tickets/${id}`),
  addComment: (id, content, is_internal = false) =>
    api.post(`/tickets/${id}/comments`, { content, is_internal }),
  dashboard: () => api.get('/tickets/dashboard'),
}

export const usersApi = {
  list: () => api.get('/users'),
  me:   () => api.get('/users/me'),
}
