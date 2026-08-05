import { apiGet, apiPost } from './client';

export function submitContactMessage(data) {
  return apiPost('/contact', data, { auth: 'optional' });
}

export async function getMyContactMessages() {
  const data = await apiGet('/contact/me');
  return data.messages || data || [];
}
