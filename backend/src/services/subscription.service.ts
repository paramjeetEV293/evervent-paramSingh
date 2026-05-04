import { cacheManager } from "../config/cache.js";
import { CachedSubscriptionRepository } from "../repositories/cached-subscription.repository.js";
import { subscriptionRepository } from "../repositories/subscription.repository.js";
import { AppError } from "../types/errors.js";
import type {
  SubscriptionCreateData,
  SubscriptionFilters,
  SubscriptionRepositoryContract,
  SubscriptionServiceContract,
  SubscriptionSummary,
  SubscriptionUpdateData
} from "../types/subscription.types.js";

export class SubscriptionService implements SubscriptionServiceContract {
  public readonly moduleName = "subscriptions" as const;

  public constructor(private readonly repository: SubscriptionRepositoryContract) {}

  public async create(data: SubscriptionCreateData): Promise<SubscriptionSummary> {
    const existingSubscription = await this.repository.findByNameAndVendor(data.name, data.vendor);

    if (existingSubscription) {
      throw new AppError("Subscription with this name and vendor already exists", 409);
    }

    return this.withEffectiveStatus(await this.repository.create(this.applyStatusRules(data)));
  }

  public async findMany(filters: SubscriptionFilters = {}): Promise<SubscriptionSummary[]> {
    const subscriptions = await this.repository.findMany(filters);

    return subscriptions.map((subscription) => this.withEffectiveStatus(subscription));
  }

  public async findById(id: string): Promise<SubscriptionSummary> {
    const subscription = await this.repository.findById(id);

    if (!subscription) {
      throw new AppError("Subscription not found", 404);
    }

    return this.withEffectiveStatus(subscription);
  }

  public async update(id: string, data: SubscriptionUpdateData): Promise<SubscriptionSummary> {
    const currentSubscription = await this.repository.findById(id);

    if (!currentSubscription) {
      throw new AppError("Subscription not found", 404);
    }

    const nextName = data.name ?? currentSubscription.name;
    const nextVendor = data.vendor ?? currentSubscription.vendor;
    const duplicateSubscription = await this.repository.findByNameAndVendor(nextName, nextVendor);

    if (duplicateSubscription && duplicateSubscription.id !== id) {
      throw new AppError("Subscription with this name and vendor already exists", 409);
    }

    return this.withEffectiveStatus(await this.repository.update(id, this.applyStatusRules(data)));
  }

  public async delete(id: string): Promise<void> {
    const currentSubscription = await this.repository.findById(id);

    if (!currentSubscription) {
      throw new AppError("Subscription not found", 404);
    }

    await this.repository.delete(id);
  }

  private applyStatusRules<T extends SubscriptionCreateData | SubscriptionUpdateData>(data: T): T {
    if (data.expiresAt && data.expiresAt <= new Date()) {
      return {
        ...data,
        status: "EXPIRED"
      };
    }

    return data;
  }

  private withEffectiveStatus(subscription: SubscriptionSummary): SubscriptionSummary {
    if (subscription.expiresAt && subscription.expiresAt <= new Date() && subscription.status !== "EXPIRED") {
      return {
        ...subscription,
        status: "EXPIRED"
      };
    }

    return subscription;
  }
}

const cachedSubscriptionRepository = new CachedSubscriptionRepository(subscriptionRepository, cacheManager);

export const subscriptionService = new SubscriptionService(cachedSubscriptionRepository);