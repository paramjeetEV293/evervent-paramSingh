import type { UserRole, UserSummary } from "./user.types.js";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface LoginResult {
  token: string;
  user: UserSummary;
}

export interface AuthServiceContract {
  login(credentials: LoginCredentials): Promise<LoginResult>;
}