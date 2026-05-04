import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required").max(120),
  description: z.string().trim().max(1000).optional()
});

export const updateDepartmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required").max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional()
});

export const departmentParamsSchema = z.object({
  id: z.string().uuid("Department ID must be a valid UUID")
});

export type CreateDepartmentDto = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentDto = z.infer<typeof updateDepartmentSchema>;
export type DepartmentParamsDto = z.infer<typeof departmentParamsSchema>;