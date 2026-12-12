const AUTH_KEY = 'trv_member_session';
const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

const PASSWORD_KEY = 'trv_admin_password';

export const DEMO_CREDENTIALS = {
  memberId: 'teamroyalvictory@gmail.com',
  password: 'DataCET@12',
};

export function rememberedPassword() {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEMO_CREDENTIALS.password;
  } catch {
    return DEMO_CREDENTIALS.password;
  }
}

export function rememberPassword(password) {
  try {
    localStorage.setItem(PASSWORD_KEY, password);
  } catch {
    /* The new password is still saved on the server. */
  }
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  const session = getSession();
  return Boolean(session?.memberId && session?.token);
}

export function getStaffRole() {
  return getSession()?.role || 'admin';
}

export function isAdminSession() {
  return getStaffRole() === 'admin';
}

export async function login(memberId, password, remember = true) {
  const id = String(memberId || '').trim();
  const pass = String(password || '');

  if (!id || !pass) {
    return { ok: false, message: 'Enter your email and password.' };
  }

  try {
    const response = await fetch(`${API_BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId: id, password: pass }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token) {
      return { ok: false, message: data.message || 'Email or password is incorrect.' };
    }

    const session = {
      memberId: data.memberId || id,
      name: data.name || '',
      role: data.role || 'admin',
      token: data.token,
      remember: Boolean(remember),
      loggedInAt: new Date().toISOString(),
    };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return { ok: true, session };
  } catch {
    return { ok: false, message: 'Unable to reach the server. Please try again.' };
  }
}

export function adminFetch(path, options = {}) {
  const session = getSession();
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    Authorization: `Bearer ${session?.token || ''}`,
    ...(options.headers || {}),
  };
  if (!isForm && !headers['Content-Type'] && !headers['content-type']) {
    headers['Content-Type'] = 'application/json';
  }
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
}

export function updateSession(patch = {}) {
  const session = getSession();
  if (!session) return null;
  const merged = { ...session };
  Object.entries(patch).forEach(([key, value]) => {
    if (value !== undefined) merged[key] = value;
  });
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(merged));
  return merged;
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}
