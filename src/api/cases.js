import { api } from './client'

export const casesApi = {
  list:   (params) => api.get('/cases', { params }),
  get:    (id)     => api.get(`/cases/${id}`),
  create: (data)   => api.post('/cases', data),
  update: (id, data) => api.patch(`/cases/${id}`, data),
  delete: (id)     => api.delete(`/cases/${id}`),
  linkTicket:   (caseId, ticketId) => api.post(`/cases/${caseId}/tickets/${ticketId}`),
  unlinkTicket: (caseId, ticketId) => api.delete(`/cases/${caseId}/tickets/${ticketId}`),
  addComment: (id, content, is_internal = false) =>
    api.post(`/cases/${id}/comments`, { content, is_internal }),
}
