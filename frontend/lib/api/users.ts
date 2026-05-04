import { apiRequest, createAuthHeaders } from "./client";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "USER";
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: "ADMIN" | "USER";
  isActive?: boolean;
}

export function listUsers(token: string) {
  return apiRequest<AdminUser[]>("/users", {
    headers: createAuthHeaders(token)
  });
}

export function createUser(token: string, payload: CreateUserPayload) {
  return apiRequest<AdminUser>("/users", {
    method: "POST",
    headers: createAuthHeaders(token),
    body: JSON.stringify(payload)
  });
}

export function updateUser(token: string, id: string, payload: UpdateUserPayload) {
  return apiRequest<AdminUser>(`/users/${id}`, {
    method: "PATCH",
    headers: createAuthHeaders(token),
    body: JSON.stringify(payload)
  });
}