const API_BASE = 'http://localhost:3000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed ${res.status}: ${text}`);
  }

  return res.json();
}

export function checkinTicket(ticketId: string) {
  return request('/checkin/by-ticket', {
    method: 'POST',
    body: JSON.stringify({ ticketId }),
  });
}

export function getBadge(ticketId: string) {
  return request(`/checkin/badge/${encodeURIComponent(ticketId)}`);
}
