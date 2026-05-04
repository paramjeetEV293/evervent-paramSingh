import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type {
  DepartmentCreateData,
  DepartmentRepositoryContract,
  DepartmentSummary,
  DepartmentUpdateData
} from "../types/department.types.js";

const departmentInclude = {
  _count: {
    select: {
      subscriptions: true
    }
  }
} satisfies Prisma.DepartmentInclude;

type DepartmentRecord = Prisma.DepartmentGetPayload<{ include: typeof departmentInclude }>;

export class DepartmentRepository implements DepartmentRepositoryContract {
  public constructor(private readonly client: PrismaClient) {}

  public async create(data: DepartmentCreateData): Promise<DepartmentSummary> {
    const department = await this.client.department.create({
      data: {
        name: data.name,
        description: data.description
      },
      include: departmentInclude
    });

    return this.toSummary(department);
  }

  public async update(id: string, data: DepartmentUpdateData): Promise<DepartmentSummary> {
    const department = await this.client.department.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description
      },
      include: departmentInclude
    });

    return this.toSummary(department);
  }

  public async findMany(): Promise<DepartmentSummary[]> {
    const departments = await this.client.department.findMany({
      orderBy: {
        name: "asc"
      },
      include: departmentInclude
    });

    return departments.map((department) => this.toSummary(department));
  }

  public async findById(id: string): Promise<DepartmentSummary | null> {
    const department = await this.client.department.findUnique({
      where: { id },
      include: departmentInclude
    });

    return department ? this.toSummary(department) : null;
  }

  public async findByName(name: string): Promise<DepartmentSummary | null> {
    const department = await this.client.department.findUnique({
      where: { name },
      include: departmentInclude
    });

    return department ? this.toSummary(department) : null;
  }

  private toSummary(department: DepartmentRecord): DepartmentSummary {
    return {
      id: department.id,
      name: department.name,
      description: department.description,
      subscriptionCount: department._count.subscriptions,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt
    };
  }
}

export const departmentRepository = new DepartmentRepository(prisma);