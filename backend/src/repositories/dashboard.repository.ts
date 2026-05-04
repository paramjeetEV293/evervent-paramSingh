import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type {
  DashboardRepositoryContract,
  DashboardSnapshot,
  DashboardSubscriptionRecord
} from "../types/dashboard.types.js";

const dashboardSubscriptionInclude = {
  owner: {
    select: {
      name: true
    }
  },
  departments: {
    select: {
      department: {
        select: {
          name: true
        }
      }
    }
  }
} satisfies Prisma.SubscriptionInclude;

type DashboardSubscriptionPayload = Prisma.SubscriptionGetPayload<{ include: typeof dashboardSubscriptionInclude }>;

export class DashboardRepository implements DashboardRepositoryContract {
  public constructor(private readonly client: PrismaClient) {}

  public async getSnapshot(): Promise<DashboardSnapshot> {
    const [subscriptions, departmentCount, userCount, activeUserCount] = await Promise.all([
      this.client.subscription.findMany({
        orderBy: {
          createdAt: "desc"
        },
        include: dashboardSubscriptionInclude
      }),
      this.client.department.count(),
      this.client.user.count(),
      this.client.user.count({
        where: {
          isActive: true
        }
      })
    ]);

    return {
      subscriptions: subscriptions.map((subscription) => this.toSubscriptionRecord(subscription)),
      departmentCount,
      userCount,
      activeUserCount
    };
  }

  private toSubscriptionRecord(subscription: DashboardSubscriptionPayload): DashboardSubscriptionRecord {
    return {
      id: subscription.id,
      name: subscription.name,
      vendor: subscription.vendor,
      status: subscription.status,
      billingCycle: subscription.billingCycle,
      amount: subscription.amount.toString(),
      currency: subscription.currency,
      startDate: subscription.startDate,
      renewalDate: subscription.renewalDate,
      expiresAt: subscription.expiresAt,
      createdAt: subscription.createdAt,
      departmentNames: subscription.departments.map((departmentLink) => departmentLink.department.name),
      ownerName: subscription.owner.name
    };
  }
}

export const dashboardRepository = new DashboardRepository(prisma);