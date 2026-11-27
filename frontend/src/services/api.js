const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api');

export function getStoredToken() {
  return localStorage.getItem('skinmatch_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('skinmatch_token', token);
  } else {
    localStorage.removeItem('skinmatch_token');
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const LINE_LOGIN_URL = `${API_BASE}/auth/line`;
