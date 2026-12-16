import { apiRequest } from './api';

export function getTasks(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return apiRequest(`/tasks${query ? `?${query}` : ''}`);
}

export function createTask(payload) {
  return apiRequest('/tasks', { method: 'POST', body: payload });
}

export function updateTask(id, payload) {
  return apiRequest(`/tasks/${id}`, { method: 'PUT', body: payload });
}

export function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, { method: 'DELETE' });
}

