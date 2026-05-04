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
  startDate: Date;
  renewalDate: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionFilters {
  userId?: string;
  status?: SubscriptionStatus;
}

export interface SubscriptionCreateData {
  name: string;
  vendor: string;
  description?: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  startDate: Date;
  renewalDate?: Date | null;
  expiresAt?: Date | null;
  userId: string;
  departmentIds: string[];
}

export type SubscriptionUpdateData = Partial<SubscriptionCreateData>;

export interface SubscriptionRepositoryContract {
  readonly moduleName: "subscriptions";

  create(data: SubscriptionCreateData): Promise<SubscriptionSummary>;
  findMany(filters?: SubscriptionFilters): Promise<SubscriptionSummary[]>;
  findById(id: string): Promise<SubscriptionSummary | null>;
  findByNameAndVendor(name: string, vendor: string): Promise<SubscriptionSummary | null>;
  update(id: string, data: SubscriptionUpdateData): Promise<SubscriptionSummary>;
  delete(id: string): Promise<void>;
}

export interface SubscriptionServiceContract {
  readonly moduleName: "subscriptions";

  create(data: SubscriptionCreateData): Promise<SubscriptionSummary>;
  findMany(filters?: SubscriptionFilters): Promise<SubscriptionSummary[]>;
  findById(id: string): Promise<SubscriptionSummary>;
  update(id: string, data: SubscriptionUpdateData): Promise<SubscriptionSummary>;
  delete(id: string): Promise<void>;
}