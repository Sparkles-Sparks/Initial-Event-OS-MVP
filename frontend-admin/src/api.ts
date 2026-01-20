const API_BASE = 'http://localhost:3000/api';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    (headers as any).Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed ${res.status}: ${text}`);
  }

  return res.json();
}

export function getEventSummary() {
  return request('/reporting/event-summary');
}

export function getTicketTypes() {
  return request('/ticketing/ticket-types');
}

export function createTicketType(dto: {
	name: string;
	priceCents: number;
	capacity?: number | null;
	isActive?: boolean;
}) {
	return request('/ticketing/ticket-types', {
		method: 'POST',
		body: JSON.stringify(dto),
	});
}

export function getSessions() {
  return request('/sessions');
}

export function getRooms() {
	return request('/sessions/rooms');
}

export function createRoom(dto: {
	name: string;
	location?: string | null;
	capacity: number;
	sortOrder?: number | null;
}) {
	return request('/sessions/rooms', {
		method: 'POST',
		body: JSON.stringify(dto),
	});
}

export function createSession(dto: {
	title: string;
	description?: string | null;
	startTime: string;
	endTime: string;
	roomId?: string | null;
	capacity?: number | null;
}) {
	return request('/sessions', {
		method: 'POST',
		body: JSON.stringify(dto),
	});
}

export function getBadge(ticketId: string) {
  return request(`/checkin/badge/${encodeURIComponent(ticketId)}`);
}

export function getHotels() {
	return request('/hotel/hotels');
}

export function createHotel(dto: {
	name: string;
	addressLine1?: string | null;
	city?: string | null;
	notes?: string | null;
}) {
	return request('/hotel/hotels', {
		method: 'POST',
		body: JSON.stringify(dto),
	});
}

export function createHotelRoomType(dto: {
	hotelId: string;
	name: string;
	totalRooms: number;
	maxGuests: number;
	pricePerNightCents: number;
	isActive?: boolean;
}) {
	return request('/hotel/room-types', {
		method: 'POST',
		body: JSON.stringify(dto),
	});
}

export function login(email: string, password: string) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getIntegrationEvents(params?: { limit?: number; type?: string }) {
	const search = new URLSearchParams();
	if (params?.limit) {
		search.set('limit', String(params.limit));
	}
	if (params?.type && params.type.trim()) {
		search.set('type', params.type.trim());
	}
	const qs = search.toString();
	const path = qs
		? `/integration/events/pending?${qs}`
		: '/integration/events/pending';
	return request(path);
}

export function ackIntegrationEvent(id: string) {
	return request(`/integration/events/${encodeURIComponent(id)}/ack`, {
		method: 'POST',
	});
}

export function failIntegrationEvent(id: string) {
	return request(`/integration/events/${encodeURIComponent(id)}/fail`, {
		method: 'POST',
	});
}
