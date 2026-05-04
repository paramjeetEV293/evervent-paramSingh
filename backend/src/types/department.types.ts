export interface DepartmentSummary {
  id: string;
  name: string;
  description: string | null;
  subscriptionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DepartmentCreateData {
  name: string;
  description?: string;
}

export interface DepartmentUpdateData {
  name?: string;
  description?: string | null;
}

export interface DepartmentRepositoryContract {
  create(data: DepartmentCreateData): Promise<DepartmentSummary>;
  update(id: string, data: DepartmentUpdateData): Promise<DepartmentSummary>;
  findMany(): Promise<DepartmentSummary[]>;
  findById(id: string): Promise<DepartmentSummary | null>;
  findByName(name: string): Promise<DepartmentSummary | null>;
}

export interface DepartmentServiceContract {
  create(data: DepartmentCreateData): Promise<DepartmentSummary>;
  update(id: string, data: DepartmentUpdateData): Promise<DepartmentSummary>;
  findMany(): Promise<DepartmentSummary[]>;
  findById(id: string): Promise<DepartmentSummary>;
}