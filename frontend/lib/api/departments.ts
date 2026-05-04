import { apiRequest, createAuthHeaders } from "./client";

export interface AdminDepartment {
  id: string;
  name: string;
  description: string | null;
  subscriptionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentPayload {
  name: string;
  description?: string;
}

export interface UpdateDepartmentPayload {
  name: string;
  description?: string | null;
}

export function createDepartment(token: string, payload: CreateDepartmentPayload) {
  return apiRequest<AdminDepartment>("/departments", {
    method: "POST",
    headers: createAuthHeaders(token),
    body: JSON.stringify(payload)
  });
}

export function listDepartments(token: string) {
  return apiRequest<AdminDepartment[]>("/departments", {
    headers: createAuthHeaders(token)
  });
}

export function getDepartment(token: string, id: string) {
  return apiRequest<AdminDepartment>(`/departments/${id}`, {
    headers: createAuthHeaders(token)
  });
}

export function updateDepartment(token: string, id: string, payload: UpdateDepartmentPayload) {
  return apiRequest<AdminDepartment>(`/departments/${id}`, {
    method: "PATCH",
    headers: createAuthHeaders(token),
    body: JSON.stringify(payload)
  });
}