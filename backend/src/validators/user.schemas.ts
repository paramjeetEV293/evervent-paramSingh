import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().transform((e) => e.toLowerCase()),
  password: z.string().min(8).max(128),
  role: z.enum(["ADMIN", "USER"]).default("USER")
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  email: z.string().trim().email().transform((e) => e.toLowerCase()).optional(),
  password: z.string().min(8).max(128).optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
  isActive: z.boolean().optional()
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
