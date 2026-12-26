import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();

const PORT = Number(process.env.PORT) || 4000;
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
const DEFAULT_ORIGINS = [
  'https://futurenaturevs.netlify.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];
const CORS_ORIGINS = Array.from(
  new Set([
    ...DEFAULT_ORIGINS,
    ...(process.env.CORS_ORIGIN || '')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
  ])
);

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn(
    '[futurenature-api] Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY in .env'
  );
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / curl / Postman requests with no Origin header
      if (!origin || CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '25mb' }));

// Prevent browsers/proxies from caching live API responses
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

function extractMissingSchemaColumn(message) {
  const match = String(message || '').match(
    /Could not find the '([^']+)' column/i
  );
  return match ? match[1] : null;
}

async function supabaseWriteWithSchemaRetry(path, method, payload, accessToken) {
  const body = { ...payload };
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return await supabaseRequest(
        path,
        {
          method,
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(body),
        },
        accessToken
      );
    } catch (err) {
      const missingCol = extractMissingSchemaColumn(err.message);
      if (missingCol && Object.prototype.hasOwnProperty.call(body, missingCol)) {
        console.warn(
          `[futurenature-api] Skipping missing/uncached column "${missingCol}" on ${path}`
        );
        delete body[missingCol];
        continue;
      }
      throw err;
    }
  }
  throw new Error('Could not save record due to repeated schema cache errors.');
}

/* ---------- Supabase Helper ---------- */
async function supabaseRequest(path, options = {}, accessToken = '') {
  const headers = {
    apikey: SUPABASE_KEY,
    'Content-Type': 'application/json',
    ...options.headers,
  };
  // Only send Authorization when we have a real user JWT (not publishable key)
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Supabase request failed (${res.status})`;
    try {
      const errBody = await res.json();
      message =
        errBody.error_description ||
        errBody.msg ||
        errBody.message ||
        errBody.hint ||
        message;
    } catch {
      // Keep default error message
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/* ---------- Auth Middleware ---------- */
function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required.' });
  }
  req.accessToken = token;
  next();
}

/* ---------- Mapping Helpers ---------- */
function toDbProduct(p) {
  return {
    id: p.id,
    category: p.category || 'raw',
    tag: p.tag || '',
    title: p.title || '',
    title_ta: p.titleTa || '',
    price: Number(p.price) || 0,
    discount_price:
      p.discountPrice !== '' && p.discountPrice != null
        ? Number(p.discountPrice)
        : null,
    display_price:
      p.displayPrice !== '' && p.displayPrice != null
        ? Number(p.displayPrice)
        : null,
    original_price: p.originalPrice ? Number(p.originalPrice) : null,
    badge: p.badge || null,
    origin: p.origin || '',
    notes: p.notes || '',
    description: p.description || '',
    description_ta: p.descriptionTa || '',
    accent: p.accent || '#E89A1C',
    image: p.image || '',
    image_alt: p.imageAlt || p.title || '',
  };
}

function fromDbProduct(row) {
  return {
    id: row.id,
    category: row.category || 'raw',
    tag: row.tag || '',
    title: row.title || '',
    titleTa: row.title_ta || '',
    price: Number(row.price) || 0,
    discountPrice:
      row.discount_price != null ? Number(row.discount_price) : null,
    displayPrice:
      row.display_price != null ? Number(row.display_price) : null,
    originalPrice: row.original_price != null ? Number(row.original_price) : null,
    badge: row.badge || null,
    origin: row.origin || '',
    notes: row.notes || '',
    description: row.description || '',
    descriptionTa: row.description_ta || '',
    accent: row.accent || '#E89A1C',
    image: row.image || '',
    imageAlt: row.image_alt || row.title || '',
  };
}

function toDbDeal(d) {
  return {
    id: d.id,
    tag: d.tag || '',
    title: d.title || '',
    description: d.description || '',
    price: Number(d.price) || 0,
    original_price: Number(d.originalPrice) || 0,
    discount: d.discount || '-20%',
    stock_left: Number(d.stockLeft) || 0,
    stock_total: Math.max(1, Number(d.stockTotal) || 1),
    accent: d.accent || '#E89A1C',
    image: d.image || '',
    image_alt: d.imageAlt || d.title || '',
  };
}

function fromDbDeal(row) {
  return {
    id: row.id,
    tag: row.tag || '',
    title: row.title || '',
    description: row.description || '',
    price: Number(row.price) || 0,
    originalPrice: Number(row.original_price) || 0,
    discount: row.discount || '-20%',
    stockLeft: Number(row.stock_left) || 0,
    stockTotal: Math.max(1, Number(row.stock_total) || 1),
    accent: row.accent || '#E89A1C',
    image: row.image || '',
    imageAlt: row.image_alt || row.title || '',
  };
}

/* ---------- Health Check ---------- */
app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'futurenature-api',
    supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_KEY),
  });
});

/* ---------- Auth Routes ---------- */
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const data = await supabaseRequest('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    return res.json({
      email: data.user?.email || email,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || null,
      expiresIn: data.expires_in || null,
    });
  } catch (err) {
    return res
      .status(err.status || 401)
      .json({ error: err.message || 'Invalid email or password.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await supabaseRequest('/auth/v1/user', { method: 'GET' }, req.accessToken);
    return res.json({ user });
  } catch (err) {
    return res
      .status(err.status || 401)
      .json({ error: err.message || 'Invalid or expired session.' });
  }
});

/* ---------- Products Routes ---------- */
app.get('/api/products', async (_req, res) => {
  try {
    const rows = await supabaseRequest(
      '/rest/v1/products?select=*&order=created_at.desc',
      { method: 'GET' }
    );
    return res.json(Array.isArray(rows) ? rows.map(fromDbProduct) : []);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to fetch products.' });
  }
});

app.post('/api/products', requireAuth, async (req, res) => {
  try {
    const payload = toDbProduct(req.body || {});
    if (!payload.id || !payload.title) {
      return res.status(400).json({ error: 'Product id and title are required.' });
    }
    const rows = await supabaseWriteWithSchemaRetry(
      '/rest/v1/products',
      'POST',
      payload,
      req.accessToken
    );
    return res.status(201).json(Array.isArray(rows) && rows[0] ? fromDbProduct(rows[0]) : req.body);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to create product.' });
  }
});

app.patch('/api/products/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const payload = toDbProduct({ ...(req.body || {}), id });
    const rows = await supabaseWriteWithSchemaRetry(
      `/rest/v1/products?id=eq.${encodeURIComponent(id)}`,
      'PATCH',
      payload,
      req.accessToken
    );
    return res.json(Array.isArray(rows) && rows[0] ? fromDbProduct(rows[0]) : req.body);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to update product.' });
  }
});

app.delete('/api/products/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    await supabaseRequest(
      `/rest/v1/products?id=eq.${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      req.accessToken
    );
    return res.status(204).end();
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to delete product.' });
  }
});

/* ---------- Daily Deals Routes ---------- */
app.get('/api/deals', async (_req, res) => {
  try {
    const rows = await supabaseRequest(
      '/rest/v1/daily_deals?select=*&order=created_at.desc',
      { method: 'GET' }
    );
    return res.json(Array.isArray(rows) ? rows.map(fromDbDeal) : []);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to fetch daily deals.' });
  }
});

app.post('/api/deals', requireAuth, async (req, res) => {
  try {
    const payload = toDbDeal(req.body || {});
    if (!payload.id || !payload.title) {
      return res.status(400).json({ error: 'Deal id and title are required.' });
    }
    const rows = await supabaseWriteWithSchemaRetry(
      '/rest/v1/daily_deals',
      'POST',
      payload,
      req.accessToken
    );
    return res.status(201).json(Array.isArray(rows) && rows[0] ? fromDbDeal(rows[0]) : req.body);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to create daily deal.' });
  }
});

app.patch('/api/deals/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const payload = toDbDeal({ ...(req.body || {}), id });
    const rows = await supabaseWriteWithSchemaRetry(
      `/rest/v1/daily_deals?id=eq.${encodeURIComponent(id)}`,
      'PATCH',
      payload,
      req.accessToken
    );
    return res.json(Array.isArray(rows) && rows[0] ? fromDbDeal(rows[0]) : req.body);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to update daily deal.' });
  }
});

app.delete('/api/deals/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    await supabaseRequest(
      `/rest/v1/daily_deals?id=eq.${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      req.accessToken
    );
    return res.status(204).end();
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to delete daily deal.' });
  }
});

/* ---------- Inquiries Routes (Web3Forms + Website) ---------- */
app.get('/api/inquiries', requireAuth, async (_req, res) => {
  try {
    const rows = await supabaseRequest(
      '/rest/v1/inquiries?select=*&order=created_at.desc',
      { method: 'GET' },
      _req.accessToken
    );
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to fetch inquiries.' });
  }
});

app.post('/api/inquiries', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const message = String(req.body?.message || '').trim();
    const source = String(req.body?.source || 'web3forms').trim().toLowerCase();

    if (!name || !email || !message) {
      return res
        .status(400)
        .json({ error: 'Name, email, and message are required.' });
    }

    const payload = {
      id: `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      email,
      phone,
      message,
      source: source || 'web3forms',
    };

    await supabaseRequest('/rest/v1/inquiries', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(payload),
    });

    return res.status(201).json(payload);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to save inquiry.' });
  }
});

app.delete('/api/inquiries/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    await supabaseRequest(
      `/rest/v1/inquiries?id=eq.${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      req.accessToken
    );
    return res.status(204).end();
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to delete inquiry.' });
  }
});

/* ---------- Customers Auth & Admin Routes ---------- */
app.post('/api/customer/signup', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const password = String(req.body?.password || '');

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters.' });
    }

    const authData = await supabaseRequest('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        data: { name, phone },
      }),
    });

    const userId =
      authData?.user?.id ||
      authData?.id ||
      `cust-${Date.now().toString(36)}`;

    const profile = { id: userId, name, email, phone };
    try {
      await supabaseRequest('/rest/v1/customers', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(profile),
      });
    } catch {
      // Non-fatal if customer row already exists
    }

    return res.status(201).json({
      customer: profile,
      accessToken: authData?.access_token || null,
      needsEmailConfirm: !authData?.access_token,
    });
  } catch (err) {
    return res
      .status(err.status || 400)
      .json({ error: err.message || 'Could not create account.' });
  }
});

app.post('/api/customer/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const data = await supabaseRequest('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const userMeta = data.user?.user_metadata || {};
    return res.json({
      customer: {
        id: data.user?.id || '',
        name: userMeta.name || email.split('@')[0],
        email: data.user?.email || email,
        phone: userMeta.phone || '',
      },
      accessToken: data.access_token,
    });
  } catch (err) {
    return res
      .status(err.status || 401)
      .json({ error: err.message || 'Invalid email or password.' });
  }
});

app.get('/api/customers', requireAuth, async (req, res) => {
  try {
    const rows = await supabaseRequest(
      '/rest/v1/customers?select=*&order=created_at.desc',
      { method: 'GET' },
      req.accessToken
    );
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to fetch customers.' });
  }
});

app.delete('/api/customers/:id', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    await supabaseRequest(
      `/rest/v1/customers?id=eq.${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      req.accessToken
    );
    return res.status(204).end();
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message || 'Failed to delete customer.' });
  }
});

app.listen(PORT, () => {
  console.log(`[futurenature-api] running on http://localhost:${PORT}`);
});
