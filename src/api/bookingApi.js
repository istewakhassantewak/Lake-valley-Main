import { apiPost } from './client';

/** Submits booking; attaches auth token when user is signed in. */
export function submitBooking(data) {
  return apiPost('/bookings', data, { auth: 'optional' });
}
