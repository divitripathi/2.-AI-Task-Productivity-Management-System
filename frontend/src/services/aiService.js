import { apiRequest } from './api';

export function generateDescription(payload) {
  return apiRequest('/ai/description', { method: 'POST', body: payload });
}

export function generateBreakdown(payload) {
  return apiRequest('/ai/breakdown', { method: 'POST', body: payload });
}

export function generatePlan(payload) {
  return apiRequest('/ai/plan', { method: 'POST', body: payload });
}

