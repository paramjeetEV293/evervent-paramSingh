import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { userRepository } from "../repositories/user.repository.js";
import { AppError } from "../types/errors.js";
import type { AuthServiceContract, LoginCredentials, LoginResult } from "../types/auth.types.js";
import type { UserRepositoryContract } from "../types/user.types.js";

export class AuthService implements AuthServiceContract {
  public constructor(private readonly repository: UserRepositoryContract) {}

  public async login(credentials: LoginCredentials): Promise<LoginResult> {
    const user = await this.repository.findByEmail(credentials.email.toLowerCase());

    if (!user || !user.isActive) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    await this.repository.updateLastLoginAt(user.id);

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    const signOptions: SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"]
    };

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role
      },
      env.JWT_SECRET,
      signOptions
    );

    return {
      token,
      user: safeUser
    };
  }
}

export const authService = new AuthService(userRepository);