import { departmentRepository } from "../repositories/department.repository.js";
import { AppError } from "../types/errors.js";
import type {
  DepartmentCreateData,
  DepartmentRepositoryContract,
  DepartmentServiceContract,
  DepartmentSummary,
  DepartmentUpdateData
} from "../types/department.types.js";

export class DepartmentService implements DepartmentServiceContract {
  public constructor(private readonly repository: DepartmentRepositoryContract) {}

  public async create(data: DepartmentCreateData): Promise<DepartmentSummary> {
    const existingDepartment = await this.repository.findByName(data.name);

    if (existingDepartment) {
      throw new AppError("Department with this name already exists", 409);
    }

    return this.repository.create(data);
  }

  public async update(id: string, data: DepartmentUpdateData): Promise<DepartmentSummary> {
    const department = await this.repository.findById(id);

    if (!department) {
      throw new AppError("Department not found", 404);
    }

    if (data.name && data.name !== department.name) {
      const existingDepartment = await this.repository.findByName(data.name);

      if (existingDepartment && existingDepartment.id !== id) {
        throw new AppError("Department with this name already exists", 409);
      }
    }

    return this.repository.update(id, data);
  }

  public async findMany(): Promise<DepartmentSummary[]> {
    return this.repository.findMany();
  }

  public async findById(id: string): Promise<DepartmentSummary> {
    const department = await this.repository.findById(id);

    if (!department) {
      throw new AppError("Department not found", 404);
    }

    return department;
  }
}

export const departmentService = new DepartmentService(departmentRepository);