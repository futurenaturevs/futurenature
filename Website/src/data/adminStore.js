const SESSION_KEY = 'fn_admin_session_v1';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://futurenature.onrender.com'
).replace(/\/$/, '');

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function apiFetch(path, options = {}, token = '') {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      `Cannot reach backend API at ${API_BASE_URL}. Start the server in the Api folder.`
    );
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.error || err.message || msg;
    } catch {
      // Keep fallback message
    }
    throw new Error(msg);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/* ---------- Health ---------- */
export async function checkApiHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ok && data?.supabaseConfigured);
  } catch {
    return false;
  }
}

/* ---------- Auth ---------- */
export function getStoredSession() {
  return readJson(SESSION_KEY, null);
}

export async function signInAdmin(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password }),
  });

  const session = {
    email: data.email || cleanEmail,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken || null,
  };
  writeJson(SESSION_KEY, session);
  return session;
}

export function signOutAdmin() {
  localStorage.removeItem(SESSION_KEY);
}

/* ---------- Products CRUD ---------- */
export async function loadProducts() {
  const rows = await apiFetch('/api/products', { method: 'GET' });
  return Array.isArray(rows) ? rows : [];
}

export async function saveProduct(product, isNew, token) {
  if (isNew) {
    await apiFetch(
      '/api/products',
      {
        method: 'POST',
        body: JSON.stringify(product),
      },
      token
    );
  } else {
    await apiFetch(
      `/api/products/${encodeURIComponent(product.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(product),
      },
      token
    );
  }
  return loadProducts();
}

export async function deleteProduct(id, token) {
  await apiFetch(
    `/api/products/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
  return loadProducts();
}

/* ---------- Daily Deals CRUD ---------- */
export async function loadDeals() {
  const rows = await apiFetch('/api/deals', { method: 'GET' });
  return Array.isArray(rows) ? rows : [];
}

export async function saveDeal(deal, isNew, token) {
  if (isNew) {
    await apiFetch(
      '/api/deals',
      {
        method: 'POST',
        body: JSON.stringify(deal),
      },
      token
    );
  } else {
    await apiFetch(
      `/api/deals/${encodeURIComponent(deal.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(deal),
      },
      token
    );
  }
  return loadDeals();
}

export async function deleteDeal(id, token) {
  await apiFetch(
    `/api/deals/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
  return loadDeals();
}
