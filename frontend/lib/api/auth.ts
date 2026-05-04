import { apiRequest } from "./client";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
  isActive: boolean;
}

export interface LoginResult {
  token: string;
  user: LoginUser;
}

export function login(payload: LoginPayload) {
  return apiRequest<LoginResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}