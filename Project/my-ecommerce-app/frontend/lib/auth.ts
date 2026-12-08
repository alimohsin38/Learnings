import { api } from '@/lib/api';

export type AppUserRole = 'customer' | 'admin';

export const DEFAULT_ADMIN_EMAIL = 'admin@shopphere.com';

export function getMainAdminEmail(): string {
  return (process.env.NEXT_PUBLIC_MAIN_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export function isSuperAdminUser(user: Pick<AppUser, 'email'> | null | undefined): boolean {
  return Boolean(user?.email && user.email.trim().toLowerCase() === getMainAdminEmail());
}

export type AppUser = {
  _id?: string;
  name: string;
  email: string;
  role: AppUserRole;
};

const STORAGE_KEY = 'shopphere-user';
const TOKEN_KEY = 'shopphere-token';
export const AUTH_STATE_EVENT = 'shopphere-auth-state';

function notifyAuthStateChange(): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new Event(AUTH_STATE_EVENT));
}

export function getStoredUser(): AppUser | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AppUser;
    return parsed && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredUser(user: AppUser, token?: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  }

  notifyAuthStateChange();
}

export function clearStoredUser(): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(TOKEN_KEY);
  notifyAuthStateChange();
}

export async function loginUser(email: string, password: string, captchaToken?: string, captchaAnswer?: string): Promise<AppUser | null> {
  try {
    const response = await api.post('auth/login', {
      email: email.trim(),
      password,
      captchaToken,
      captchaAnswer,
    });

    const user = response.data?.data?.user as AppUser | undefined;
    const token = response.data?.data?.token as string | undefined;

    if (!user) {
      return null;
    }

    setStoredUser(user, token);
    return user;
  } catch {
    return null;
  }
}

export async function signupUser(name: string, email: string, password: string, captchaToken?: string, captchaAnswer?: string): Promise<AppUser | null> {
  try {
    const response = await api.post('auth/register', {
      name: name.trim(),
      email: email.trim(),
      password,
      captchaToken,
      captchaAnswer,
    });

    const user = response.data?.data?.user as AppUser | undefined;
    const token = response.data?.data?.token as string | undefined;

    if (!user) {
      return null;
    }

    setStoredUser(user, token);
    return user;
  } catch {
    return null;
  }
}

export async function getCaptchaChallenge() {
  const response = await api.get('auth/captcha');
  return response.data?.data ?? null;
}

export async function requestPasswordReset(email: string, captchaToken?: string, captchaAnswer?: string) {
  const response = await api.post('auth/forgot-password', {
    email: email.trim(),
    captchaToken,
    captchaAnswer,
  });

  return response.data?.data ?? {};
}

export async function resetPassword(email: string, resetCode: string, newPassword: string, captchaToken?: string, captchaAnswer?: string) {
  const response = await api.post('auth/reset-password', {
    email: email.trim(),
    resetCode: resetCode.trim(),
    newPassword: newPassword.trim(),
    captchaToken,
    captchaAnswer,
  });

  return response.data?.data ?? {};
}

export async function getCurrentUser(): Promise<AppUser | null> {
  try {
    const token = getStoredToken();
    if (!token) {
      return null;
    }

    const response = await api.get('auth/me');
    const user = response.data?.data?.user as AppUser | undefined;
    if (!user) {
      return null;
    }

    setStoredUser(user, token);
    return user;
  } catch {
    clearStoredUser();
    return null;
  }
}

export async function signInUser(email: string, password: string): Promise<AppUser | null> {
  return loginUser(email, password);
}
