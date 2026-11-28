/*
 * Tiny fetch wrapper for the Express API.
 * In development Vite proxies /api and /uploads to the server (see vite.config.js).
 * If the API is hosted elsewhere, set VITE_API_URL=https://api.example.com in client/.env
 */
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/** Turn a stored path like /uploads/products/x.jpg into a full URL */
export const mediaUrl = p => (!p ? '' : /^(https?:|data:|blob:)/.test(p) ? p : `${API_BASE}${p.startsWith('/') ? '' : '/'}${p}`);

export class ApiError extends Error {
  constructor(status, message, errors) { super(message); this.status = status; this.errors = errors || {}; }
}

/**
 * api('/api/site')
 * api('/api/submissions', { method: 'POST', body: {...} })
 * api('/api/admin/products', { method: 'POST', form: formData, token })
 */
export async function api(path, { method = 'GET', body, form, token, signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method, headers, signal,
      body: form || (body !== undefined ? JSON.stringify(body) : undefined)
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, 'Cannot reach the server. Please check your connection and try again.');
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : null;
  if (!res.ok) throw new ApiError(res.status, data?.message || `Request failed (${res.status})`, data?.errors);
  return data;
}
