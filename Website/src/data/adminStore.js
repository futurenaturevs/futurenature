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
  const session = readJson(SESSION_KEY, null);
  const token = session?.accessToken;
  if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return session;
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

/* ---------- Fast Local Cache (Stale-While-Revalidate) ---------- */
const PRODUCTS_CACHE_KEY = 'fn_cache_products_v1';
const DEALS_CACHE_KEY = 'fn_cache_deals_v1';

export function getCachedProducts() {
  const rows = readJson(PRODUCTS_CACHE_KEY, []);
  return Array.isArray(rows) ? rows : [];
}

export function getCachedDeals() {
  const rows = readJson(DEALS_CACHE_KEY, []);
  return Array.isArray(rows) ? rows : [];
}

/* ---------- Products CRUD ---------- */
export async function loadProducts() {
  const rows = await apiFetch('/api/products', { method: 'GET' });
  const list = Array.isArray(rows) ? rows : [];
  writeJson(PRODUCTS_CACHE_KEY, list);
  return list;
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
  const list = Array.isArray(rows) ? rows : [];
  writeJson(DEALS_CACHE_KEY, list);
  return list;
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

/* ---------- Inquiries CRUD (Web3Forms + Website) ---------- */
export async function saveInquiry(inquiry) {
  return apiFetch('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(inquiry),
  });
}

export async function loadInquiries(token) {
  const rows = await apiFetch('/api/inquiries', { method: 'GET' }, token);
  return Array.isArray(rows) ? rows : [];
}

export async function deleteInquiry(id, token) {
  await apiFetch(
    `/api/inquiries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
  return loadInquiries(token);
}

/* ---------- Customers Auth & Admin CRUD ---------- */
const CUSTOMER_SESSION_KEY = 'fn_customer_session_v1';

export function getCustomerSession() {
  return readJson(CUSTOMER_SESSION_KEY, null);
}

export function signOutCustomer() {
  localStorage.removeItem(CUSTOMER_SESSION_KEY);
}

export async function signUpCustomer({ name, email, phone, password }) {
  const data = await apiFetch('/api/customer/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password }),
  });
  if (data?.accessToken && data?.customer) {
    writeJson(CUSTOMER_SESSION_KEY, {
      ...data.customer,
      accessToken: data.accessToken,
    });
  }
  return data;
}

export async function signInCustomer({ email, password }) {
  const data = await apiFetch('/api/customer/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const session = {
    ...(data?.customer || {}),
    accessToken: data?.accessToken || '',
  };
  writeJson(CUSTOMER_SESSION_KEY, session);
  return session;
}

export async function loadCustomers(token) {
  const rows = await apiFetch('/api/customers', { method: 'GET' }, token);
  return Array.isArray(rows) ? rows : [];
}

export async function deleteCustomer(id, token) {
  await apiFetch(
    `/api/customers/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
  return loadCustomers(token);
}
