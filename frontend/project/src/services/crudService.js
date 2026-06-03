import apiClient from "./apiClient.ts";

export const createCrudService = (resource) => ({
  // GET: /resource
  getAll: (params) => apiClient.get(`/${resource}`, { params }),

  // GET: /resource/{id}
  getById: (id) => apiClient.get(`/${resource}/${id}`),

  // POST: /resource
  create: (data) => apiClient.post(`/${resource}`, data),

  // PUT: /resource/{id}  (Update)
  update: (id, data) => apiClient.put(`/${resource}/${id}`, data),

  // DELETE: /resource/{id}
  remove: (id) => apiClient.delete(`/${resource}/${id}`),
});
