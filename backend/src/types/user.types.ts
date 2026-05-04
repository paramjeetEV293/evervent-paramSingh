export type UserRole = "ADMIN" | "USER";

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthenticatedUser extends UserSummary {
  passwordHash: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface UserRepositoryContract {
  findByEmail(email: string): Promise<AuthenticatedUser | null>;
  findById(id: string): Promise<UserSummary | null>;
  findMany(): Promise<UserSummary[]>;
  updateLastLoginAt(id: string): Promise<void>;
  create(dto: CreateUserDto & { passwordHash: string }): Promise<UserSummary>;
  update(id: string, dto: UpdateUserDto & { passwordHash?: string }): Promise<UserSummary>;
}

export interface UserServiceContract {
  findMany(): Promise<UserSummary[]>;
  create(dto: CreateUserDto): Promise<UserSummary>;
  update(id: string, dto: UpdateUserDto): Promise<UserSummary>;
}