import { dashboardRepository } from "../repositories/dashboard.repository.js";
import type {
  DashboardAttentionItem,
  DashboardHighlight,
  DashboardMoneyPoint,
  DashboardRepositoryContract,
  DashboardServiceContract,
  DashboardSnapshot,
  DashboardStatusPoint,
  DashboardSubscriptionRecord,
  DashboardSummary
} from "../types/dashboard.types.js";
import type { SubscriptionStatus } from "../types/subscription.types.js";

const statusColors: Record<SubscriptionStatus, string> = {
  ACTIVE: "#0f766e",
  TRIAL: "#2563eb",
  PAUSED: "#f59e0b",
  EXPIRED: "#dc2626"
};

export class DashboardService implements DashboardServiceContract {
  public constructor(private readonly repository: DashboardRepositoryContract) {}

  public async getSummary(): Promise<DashboardSummary> {
    const snapshot = await this.repository.getSnapshot();
    const now = new Date();
    const subscriptions = snapshot.subscriptions.map((subscription) => ({
      ...subscription,
      status: this.getEffectiveStatus(subscription, now)
    }));
    const activeSubscriptions = subscriptions.filter((subscription) => this.isActiveForSpend(subscription, now));
    const reportingCurrency = this.getReportingCurrency(activeSubscriptions, subscriptions);
    const monthlySpend = activeSubscriptions.reduce((total, subscription) => total + this.getMonthlyCost(subscription), 0);
    const annualizedSpend = this.getAnnualizedSpend(monthlySpend);
    const renewalDueCount = subscriptions.filter((subscription) => this.isRenewalDue(subscription, now)).length;
    const trialCount = subscriptions.filter((subscription) => subscription.status === "TRIAL").length;
    const expiredCount = subscriptions.filter((subscription) => subscription.status === "EXPIRED").length;
    const linkedDepartmentCount = new Set(subscriptions.flatMap((subscription) => subscription.departmentNames)).size;

    return {
      metrics: {
        subscriptions: {
          label: "Subscriptions",
          value: subscriptions.length.toString(),
          trend: `${activeSubscriptions.length} active or trial`
        },
        monthlySpend: {
          label: "Monthly spend",
          value: this.formatCurrency(monthlySpend, reportingCurrency),
          trend: `${this.formatCurrency(annualizedSpend, reportingCurrency)} annualized`
        },
        departments: {
          label: "Departments",
          value: snapshot.departmentCount.toString(),
          trend: `${linkedDepartmentCount} linked to subscriptions`
        },
        users: {
          label: "Users",
          value: snapshot.userCount.toString(),
          trend: `${snapshot.activeUserCount} active users`
        }
      },
      highlights: this.getHighlights(monthlySpend, annualizedSpend, linkedDepartmentCount, reportingCurrency),
      monthlySpendTrend: this.getMonthlySpendTrend(activeSubscriptions, now, reportingCurrency),
      statusMix: this.getStatusMix(subscriptions),
      departmentSpend: this.getDepartmentSpend(activeSubscriptions, reportingCurrency),
      attentionQueue: this.getAttentionQueue(snapshot, renewalDueCount, trialCount, expiredCount),
      recentSubscriptions: subscriptions.slice(0, 5).map((subscription) => ({
        id: subscription.id,
        name: subscription.name,
        vendor: subscription.vendor,
        status: subscription.status,
        monthlyCost: this.roundMoney(this.getMonthlyCost(subscription)),
        currency: subscription.currency,
        renewalDate: subscription.renewalDate,
        departments: subscription.departmentNames
      })),
      generatedAt: now
    };
  }

  private getEffectiveStatus(subscription: DashboardSubscriptionRecord, now: Date): SubscriptionStatus {
    if (subscription.expiresAt && subscription.expiresAt <= now) {
      return "EXPIRED";
    }

    return subscription.status;
  }

  private isActiveForSpend(subscription: DashboardSubscriptionRecord, now: Date): boolean {
    return ["ACTIVE", "TRIAL"].includes(this.getEffectiveStatus(subscription, now));
  }

  private getMonthlyCost(subscription: DashboardSubscriptionRecord): number {
    const amount = Number(subscription.amount);

    return subscription.billingCycle === "YEARLY" ? amount / 12 : amount;
  }

  private getAnnualizedSpend(monthlySpend: number): number {
    return monthlySpend * 12;
  }

  private getHighlights(
    monthlySpend: number,
    annualizedSpend: number,
    linkedDepartmentCount: number,
    reportingCurrency: string
  ): DashboardHighlight[] {
    return [
      {
        label: "Current run rate",
        value: this.formatCurrency(monthlySpend, reportingCurrency),
        helper: "Active and trial monthly cost",
        tone: "#4f46e5"
      },
      {
        label: "Annual forecast",
        value: this.formatCurrency(annualizedSpend, reportingCurrency),
        helper: "Projected yearly spend",
        tone: "#4338ca"
      },
      {
        label: "Teams linked",
        value: linkedDepartmentCount.toString(),
        helper: "Departments with subscriptions",
        tone: "#312e81"
      }
    ];
  }

  private getMonthlySpendTrend(
    subscriptions: DashboardSubscriptionRecord[],
    now: Date,
    reportingCurrency: string
  ): DashboardMoneyPoint[] {
    return Array.from({ length: 12 }, (_value, index) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999);
      const value = subscriptions.reduce((total, subscription) => {
        const started = subscription.startDate <= monthEnd;
        const notExpired = !subscription.expiresAt || subscription.expiresAt >= monthStart;

        return started && notExpired ? total + this.getMonthlyCost(subscription) : total;
      }, 0);

      return {
        label: new Intl.DateTimeFormat("en-US", { month: "short" }).format(monthDate),
        value: this.roundMoney(value),
        formattedValue: this.formatCurrency(value, reportingCurrency)
      };
    });
  }

  private getStatusMix(subscriptions: DashboardSubscriptionRecord[]): DashboardStatusPoint[] {
    const counts = subscriptions.reduce<Record<SubscriptionStatus, number>>(
      (totals, subscription) => ({
        ...totals,
        [subscription.status]: totals[subscription.status] + 1
      }),
      { ACTIVE: 0, TRIAL: 0, PAUSED: 0, EXPIRED: 0 }
    );

    return (["ACTIVE", "TRIAL", "PAUSED", "EXPIRED"] as SubscriptionStatus[]).map((status) => ({
      label: this.toTitleCase(status),
      value: counts[status],
      color: statusColors[status]
    }));
  }

  private getDepartmentSpend(subscriptions: DashboardSubscriptionRecord[], reportingCurrency: string): DashboardMoneyPoint[] {
    const spendByDepartment = new Map<string, number>();

    for (const subscription of subscriptions) {
      const departments = subscription.departmentNames.length > 0 ? subscription.departmentNames : ["Unassigned"];
      const allocatedSpend = this.getMonthlyCost(subscription) / departments.length;

      for (const department of departments) {
        spendByDepartment.set(department, (spendByDepartment.get(department) ?? 0) + allocatedSpend);
      }
    }

    return Array.from(spendByDepartment.entries())
      .map(([label, value]) => ({
        label,
        value: this.roundMoney(value),
        formattedValue: this.formatCurrency(value, reportingCurrency)
      }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 6);
  }

  private getReportingCurrency(
    activeSubscriptions: DashboardSubscriptionRecord[],
    subscriptions: DashboardSubscriptionRecord[]
  ): string {
    return activeSubscriptions[0]?.currency ?? subscriptions[0]?.currency ?? "INR";
  }

  private getAttentionQueue(
    snapshot: DashboardSnapshot,
    renewalDueCount: number,
    trialCount: number,
    expiredCount: number
  ): DashboardAttentionItem[] {
    const totalSubscriptions = Math.max(snapshot.subscriptions.length, 1);

    return [
      {
        label: "Renewals due",
        count: renewalDueCount,
        percent: this.toPercent(renewalDueCount, totalSubscriptions),
        color: "#ef4444"
      },
      {
        label: "Trial reviews",
        count: trialCount,
        percent: this.toPercent(trialCount, totalSubscriptions),
        color: "#f59e0b"
      },
      {
        label: "Expired contracts",
        count: expiredCount,
        percent: this.toPercent(expiredCount, totalSubscriptions),
        color: "#64748b"
      }
    ];
  }

  private isRenewalDue(subscription: DashboardSubscriptionRecord, now: Date): boolean {
    if (!subscription.renewalDate) {
      return false;
    }

    const windowEnd = new Date(now);
    windowEnd.setDate(windowEnd.getDate() + 45);

    return subscription.renewalDate >= now && subscription.renewalDate <= windowEnd;
  }

  private toPercent(value: number, total: number): number {
    return Math.min(100, Math.round((value / total) * 100));
  }

  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }

  private formatCurrency(value: number, currency: string): string {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: value >= 1000 ? 0 : 2
    }).format(value);
  }

  private toTitleCase(value: string): string {
    return value.charAt(0) + value.slice(1).toLowerCase();
  }
}

export const dashboardService = new DashboardService(dashboardRepository);