const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// carries: code, status, errors
export class ApiError extends Error {}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  let payload;

  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart Content-Type itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach server. Please try again in a minute.');
  }

  if (!res.ok) {
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (res.status === 401 && auth) {
      setToken(null);
      window.dispatchEvent(new Event('auth:logout'));
    }
    const m = data?.message;
    const message = Array.isArray(m) ? m.join(', ') : m || 'Request failed';
    const err = new ApiError(message);
    err.code = data?.code;
    err.status = res.status;
    err.errors = data?.errors;
    throw err;
  }
  return res;
}

async function request(path, options = {}) {
  const res = await send(path, options);
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  // for file downloads: returns the raw Response (use res.blob())
  download: (path, body) => send(path, { method: 'POST', body }),
};
