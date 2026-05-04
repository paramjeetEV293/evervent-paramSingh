const tokenKey = "subscription_admin_token";
const userKey = "subscription_admin_user";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
}

export function saveSession(token: string, user: StoredUser) {
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem(tokenKey);
}

export function getStoredUser(): StoredUser | null {
  const value = localStorage.getItem(userKey);

  if (!value) {
    return null;
  }

  return JSON.parse(value) as StoredUser;
}

export function clearSession() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
}