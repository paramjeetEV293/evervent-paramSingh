import { apiRequest } from "./client";

export type SubscriptionStatus = "TRIAL" | "ACTIVE" | "PAUSED" | "EXPIRED";
export type BillingCycle = "MONTHLY" | "YEARLY";

export interface SubscriptionSummary {
  id: string;
  name: string;
  vendor: string;
  description: string | null;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: string;
  currency: string;
  userId: string;
  departmentIds: string[];
  startDate: string;
  renewalDate: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionPayload {
  name: string;
  vendor: string;
  description?: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  startDate: string;
  renewalDate?: string | null;
  expiresAt?: string | null;
  userId: string;
  departmentIds: string[];
}

export async function listSubscriptions(): Promise<SubscriptionSummary[]> {
  return apiRequest<SubscriptionSummary[]>("/subscriptions", {
    cache: "no-store"
  });
}

export async function createSubscription(payload: CreateSubscriptionPayload): Promise<SubscriptionSummary> {
  return apiRequest<SubscriptionSummary>("/subscriptions", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}