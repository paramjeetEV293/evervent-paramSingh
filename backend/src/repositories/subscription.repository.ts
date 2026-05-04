import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type {
  SubscriptionCreateData,
  SubscriptionFilters,
  SubscriptionRepositoryContract,
  SubscriptionSummary,
  SubscriptionUpdateData
} from "../types/subscription.types.js";

const subscriptionInclude = {
  departments: {
    select: {
      departmentId: true
    }
  }
} satisfies Prisma.SubscriptionInclude;

type SubscriptionRecord = Prisma.SubscriptionGetPayload<{ include: typeof subscriptionInclude }>;

export class SubscriptionRepository implements SubscriptionRepositoryContract {
  public readonly moduleName = "subscriptions" as const;

  public constructor(private readonly client: PrismaClient) {}

  public async create(data: SubscriptionCreateData): Promise<SubscriptionSummary> {
    const subscription = await this.client.subscription.create({
      data: {
        name: data.name,
        vendor: data.vendor,
        description: data.description,
        status: data.status,
        billingCycle: data.billingCycle,
        amount: data.amount,
        currency: data.currency,
        startDate: data.startDate,
        renewalDate: data.renewalDate,
        expiresAt: data.expiresAt,
        owner: {
          connect: {
            id: data.userId
          }
        },
        departments: {
          create: data.departmentIds.map((departmentId) => ({
            department: {
              connect: {
                id: departmentId
              }
            }
          }))
        }
      },
      include: subscriptionInclude
    });

    return this.toSummary(subscription);
  }

  public async findMany(filters: SubscriptionFilters = {}): Promise<SubscriptionSummary[]> {
    const subscriptions = await this.client.subscription.findMany({
      where: {
        userId: filters.userId,
        status: filters.status
      },
      orderBy: {
        createdAt: "desc"
      },
      include: subscriptionInclude
    });

    return subscriptions.map((subscription) => this.toSummary(subscription));
  }

  public async findById(id: string): Promise<SubscriptionSummary | null> {
    const subscription = await this.client.subscription.findUnique({
      where: { id },
      include: subscriptionInclude
    });

    return subscription ? this.toSummary(subscription) : null;
  }

  public async findByNameAndVendor(name: string, vendor: string): Promise<SubscriptionSummary | null> {
    const subscription = await this.client.subscription.findUnique({
      where: {
        subscriptions_name_vendor_unique: {
          name,
          vendor
        }
      },
      include: subscriptionInclude
    });

    return subscription ? this.toSummary(subscription) : null;
  }

  public async update(id: string, data: SubscriptionUpdateData): Promise<SubscriptionSummary> {
    const { departmentIds, ...subscriptionData } = data;

    const subscription = await this.client.$transaction(async (transaction) => {
      if (departmentIds) {
        await transaction.subscriptionDepartments.deleteMany({
          where: {
            subscriptionId: id
          }
        });
      }

      return transaction.subscription.update({
        where: { id },
        data: {
          ...subscriptionData,
          departments: departmentIds
            ? {
                create: departmentIds.map((departmentId) => ({
                  department: {
                    connect: {
                      id: departmentId
                    }
                  }
                }))
              }
            : undefined
        },
        include: subscriptionInclude
      });
    });

    return this.toSummary(subscription);
  }

  public async delete(id: string): Promise<void> {
    await this.client.subscription.delete({
      where: { id }
    });
  }

  private toSummary(subscription: SubscriptionRecord): SubscriptionSummary {
    return {
      id: subscription.id,
      name: subscription.name,
      vendor: subscription.vendor,
      description: subscription.description,
      status: subscription.status,
      billingCycle: subscription.billingCycle,
      amount: subscription.amount.toString(),
      currency: subscription.currency,
      userId: subscription.userId,
      departmentIds: subscription.departments.map((department) => department.departmentId),
      startDate: subscription.startDate,
      renewalDate: subscription.renewalDate,
      expiresAt: subscription.expiresAt,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt
    };
  }
}

export const subscriptionRepository = new SubscriptionRepository(prisma);