import bcrypt from "bcryptjs";
import { userRepository } from "../repositories/user.repository.js";
import { AppError } from "../types/errors.js";
import type { CreateUserDto, UpdateUserDto, UserRepositoryContract, UserServiceContract, UserSummary } from "../types/user.types.js";

export class UserService implements UserServiceContract {
  public constructor(private readonly repository: UserRepositoryContract) {}

  public async findMany(): Promise<UserSummary[]> {
    return this.repository.findMany();
  }

  public async create(dto: CreateUserDto): Promise<UserSummary> {
    const existing = await this.repository.findByEmail(dto.email);

    if (existing) {
      throw new AppError("A user with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.repository.create({ ...dto, passwordHash });
  }

  public async update(id: string, dto: UpdateUserDto): Promise<UserSummary> {
    const existing = await this.repository.findById(id);

    if (!existing) {
      throw new AppError("User not found", 404);
    }

    if (dto.email && dto.email !== existing.email) {
      const conflict = await this.repository.findByEmail(dto.email);
      if (conflict) {
        throw new AppError("A user with this email already exists", 409);
      }
    }

    const passwordHash = dto.password ? await bcrypt.hash(dto.password, 12) : undefined;

    return this.repository.update(id, { ...dto, passwordHash });
  }
}

export const userService = new UserService(userRepository);