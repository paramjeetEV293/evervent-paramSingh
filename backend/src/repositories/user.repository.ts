import type { PrismaClient, User } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { AuthenticatedUser, CreateUserDto, UpdateUserDto, UserRepositoryContract, UserSummary } from "../types/user.types.js";

export class UserRepository implements UserRepositoryContract {
  public constructor(private readonly client: PrismaClient) {}

  public async findByEmail(email: string): Promise<AuthenticatedUser | null> {
    const user = await this.client.user.findUnique({
      where: { email }
    });

    return user ? this.toAuthenticatedUser(user) : null;
  }

  public async findMany(): Promise<UserSummary[]> {
    const users = await this.client.user.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    return users.map((user) => this.toSummary(user));
  }

  public async updateLastLoginAt(id: string): Promise<void> {
    await this.client.user.update({
      where: { id },
      data: {
        lastLoginAt: new Date()
      }
    });
  }

  public async findById(id: string): Promise<UserSummary | null> {
    const user = await this.client.user.findUnique({ where: { id } });
    return user ? this.toSummary(user) : null;
  }

  public async create(dto: CreateUserDto & { passwordHash: string }): Promise<UserSummary> {
    const user = await this.client.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: dto.passwordHash,
        role: dto.role
      }
    });

    return this.toSummary(user);
  }

  public async update(id: string, dto: UpdateUserDto & { passwordHash?: string }): Promise<UserSummary> {
    const user = await this.client.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.passwordHash !== undefined && { passwordHash: dto.passwordHash }),
        ...(dto.role !== undefined && { role: dto.role }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive })
      }
    });

    return this.toSummary(user);
  }

  private toAuthenticatedUser(user: User): AuthenticatedUser {
    return {
      ...this.toSummary(user),
      passwordHash: user.passwordHash
    };
  }

  private toSummary(user: User): UserSummary {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}

export const userRepository = new UserRepository(prisma);