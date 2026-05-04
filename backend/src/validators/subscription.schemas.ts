import { z } from "zod";

const subscriptionStatusSchema = z.enum(["TRIAL", "ACTIVE", "PAUSED", "EXPIRED"]);
const billingCycleSchema = z.enum(["MONTHLY", "YEARLY"]);
const isoDateSchema = z.coerce.date();

const currencySchema = z
  .string()
  .trim()
  .length(3, "Currency must use a 3-letter ISO code")
  .transform((value) => value.toUpperCase());

const departmentIdsSchema = z
  .array(z.string().uuid())
  .refine((departmentIds) => new Set(departmentIds).size === departmentIds.length, {
    message: "Department IDs must be unique"
  })
  .default([]);

export const subscriptionIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const listSubscriptionsQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  status: subscriptionStatusSchema.optional()
});

export const createSubscriptionSchema = z.object({
  name: z.string().trim().min(1).max(180),
  vendor: z.string().trim().min(1).max(180),
  description: z.string().trim().max(5000).optional(),
  status: subscriptionStatusSchema.default("TRIAL"),
  billingCycle: billingCycleSchema,
  amount: z.coerce.number().positive(),
  currency: currencySchema.default("INR"),
  startDate: isoDateSchema,
  renewalDate: isoDateSchema.nullish(),
  expiresAt: isoDateSchema.nullish(),
  userId: z.string().uuid(),
  departmentIds: departmentIdsSchema
});

export const updateSubscriptionSchema = createSubscriptionSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one subscription field is required"
  });

export type CreateSubscriptionDto = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionDto = z.infer<typeof updateSubscriptionSchema>;
export type SubscriptionIdParams = z.infer<typeof subscriptionIdParamsSchema>;
export type ListSubscriptionsQuery = z.infer<typeof listSubscriptionsQuerySchema>;