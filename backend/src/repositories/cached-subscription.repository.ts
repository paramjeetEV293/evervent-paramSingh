import type { CacheManager } from "../cache/cache.manager.js";
import type {
  SubscriptionCreateData,
  SubscriptionFilters,
  SubscriptionRepositoryContract,
  SubscriptionSummary,
  SubscriptionUpdateData
} from "../types/subscription.types.js";

const KEYS = {
  byId: (id: string) => `sub:id:${id}`,
  byList: (filters: SubscriptionFilters) => `sub:list:${filters.userId ?? "_"}:${filters.status ?? "_"}`,
  byNameVendor: (name: string, vendor: string) => `sub:nv:${encodeURIComponent(name)}:${encodeURIComponent(vendor)}`,
  LIST_PATTERN: "sub:list:*",
  NV_PATTERN: "sub:nv:*"
} as const;

/**
 * Revive Date fields after JSON.parse() turns them into strings.
 */
function revive(raw: unknown): SubscriptionSummary {
  const s = raw as SubscriptionSummary;
  return {
    ...s,
    startDate: new Date(s.startDate as unknown as string),
    renewalDate: s.renewalDate ? new Date(s.renewalDate as unknown as string) : null,
    expiresAt: s.expiresAt ? new Date(s.expiresAt as unknown as string) : null,
    createdAt: new Date(s.createdAt as unknown as string),
    updatedAt: new Date(s.updatedAt as unknown as string)
  };
}

/**
 * Caching decorator for SubscriptionRepositoryContract.
 * Read path:  LRU → Redis → DB (inner repository)
 * Write path: delegate to inner, then invalidate affected cache keys.
 */
export class CachedSubscriptionRepository implements SubscriptionRepositoryContract {
  public readonly moduleName = "subscriptions" as const;

  public constructor(
    private readonly inner: SubscriptionRepositoryContract,
    private readonly cache: CacheManager
  ) {}

  public async create(data: SubscriptionCreateData): Promise<SubscriptionSummary> {
    const result = await this.inner.create(data);
    await this.cache.invalidatePattern(KEYS.LIST_PATTERN);
    return result;
  }

  public async findMany(filters: SubscriptionFilters = {}): Promise<SubscriptionSummary[]> {
    const key = KEYS.byList(filters);
    const cached = await this.cache.get<unknown[]>(key);
    if (cached) return cached.map(revive);

    const result = await this.inner.findMany(filters);
    await this.cache.set(key, result);
    return result;
  }

  public async findById(id: string): Promise<SubscriptionSummary | null> {
    const key = KEYS.byId(id);
    const cached = await this.cache.get<unknown>(key);
    if (cached) return revive(cached);

    const result = await this.inner.findById(id);
    if (result !== null) {
      await this.cache.set(key, result);
    }
    return result;
  }

  public async findByNameAndVendor(name: string, vendor: string): Promise<SubscriptionSummary | null> {
    const key = KEYS.byNameVendor(name, vendor);
    const cached = await this.cache.get<unknown>(key);
    if (cached) return revive(cached);

    const result = await this.inner.findByNameAndVendor(name, vendor);
    if (result !== null) {
      await this.cache.set(key, result);
    }
    return result;
  }

  public async update(id: string, data: SubscriptionUpdateData): Promise<SubscriptionSummary> {
    const result = await this.inner.update(id, data);
    await Promise.all([
      this.cache.invalidate(KEYS.byId(id)),
      this.cache.invalidatePattern(KEYS.LIST_PATTERN),
      this.cache.invalidatePattern(KEYS.NV_PATTERN)
    ]);
    return result;
  }

  public async delete(id: string): Promise<void> {
    await this.inner.delete(id);
    await Promise.all([
      this.cache.invalidate(KEYS.byId(id)),
      this.cache.invalidatePattern(KEYS.LIST_PATTERN)
    ]);
  }
}
