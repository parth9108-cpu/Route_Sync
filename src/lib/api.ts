import { API_BASE_URL } from './config';

export type Location = { lat: number; lng: number };

export type Restaurant = {
  _id: string;
  name: string;
  location: Location;
};

export type Rider = {
  _id: string;
  name: string;
  location: Location;
  capacity: number;
  active_stops: number;
};

export type Order = {
  _id: string;
  user_id: string;
  rider_id: string | null;
  primary_restaurant_id: string;
  secondary_restaurant_ids: string[];
  customer_location: Location;
  status: string;
  created_at: string;
};

export type MrRecommendation = {
  restaurant: {
    _id: string;
    name: string;
    location: Location;
    prep_time_min?: number;
  };
  base_eta_sec: number;
  new_eta_sec: number;
  detour_added_sec: number;
  corridor_distance_m: number;
};

export type MrRecommendationsOut = {
  primary_restaurant_id: string;
  base_eta_sec: number;
  buffer_m: number;
  tolerance_sec: number;
  recommendations: MrRecommendation[];
};

export type TokenOut = { access_token: string; token_type: string };

function getToken(): string | null {
  return localStorage.getItem('access_token');
}

export function setToken(token: string | null): void {
  if (!token) {
    localStorage.removeItem('access_token');
    return;
  }
  localStorage.setItem('access_token', token);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }

  return (await res.json()) as T;
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),
  restaurants: () => request<Restaurant[]>('/restaurants'),
  riders: () => request<Rider[]>('/riders'),
  login: (email: string, password: string) =>
    request<TokenOut>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  createOrder: (payload: {
    primary_restaurant_id: string;
    secondary_restaurant_ids: string[];
    customer_location: Location;
  }) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  listOrders: () => request<Order[]>('/orders'),
  updateOrderStatus: (orderId: string, status: string) =>
    request<Order>(`/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  mrRecommendations: (payload: {
    primary_restaurant_id: string;
    customer_location: Location;
    buffer_m?: number;
    tolerance_sec?: number;
  }) => request<MrRecommendationsOut>('/mr/recommendations', { method: 'POST', body: JSON.stringify(payload) }),
};
