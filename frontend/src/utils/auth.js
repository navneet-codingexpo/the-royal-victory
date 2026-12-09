const AUTH_KEY = 'trv_member_session';

export const DEMO_CREDENTIALS = {
  memberId: 'TRV1001',
  password: 'Victory@123',
};

export function getSession() {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getSession()?.memberId);
}

export function login(memberId, password, remember = true) {
  const id = String(memberId || '').trim();
  const pass = String(password || '');

  if (!id || !pass) {
    return { ok: false, message: 'Enter member ID and password.' };
  }

  const session = {
    memberId: id,
    remember: Boolean(remember),
    loggedInAt: new Date().toISOString(),
  };

  sessionStorage.setItem(AUTH_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}
