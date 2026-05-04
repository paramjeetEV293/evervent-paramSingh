import type { BillingCycle, SubscriptionStatus } from "./subscription.types.js";

export interface DashboardSubscriptionRecord {
  id: string;
  name: string;
  vendor: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: string;
  currency: string;
  startDate: Date;
  renewalDate: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  departmentNames: string[];
  ownerName: string;
}

export interface DashboardSnapshot {
  subscriptions: DashboardSubscriptionRecord[];
  departmentCount: number;
  userCount: number;
  activeUserCount: number;
}

export interface DashboardMetric {
  label: string;
  value: string;
  trend: string;
}

export interface DashboardChartPoint {
  label: string;
  value: number;
}

export interface DashboardMoneyPoint extends DashboardChartPoint {
  formattedValue: string;
}

export interface DashboardStatusPoint extends DashboardChartPoint {
  color: string;
}

export interface DashboardHighlight {
  label: string;
  value: string;
  helper: string;
  tone: string;
}

export interface DashboardAttentionItem {
  label: string;
  count: number;
  percent: number;
  color: string;
}

export interface DashboardRecentSubscription {
  id: string;
  name: string;
  vendor: string;
  status: SubscriptionStatus;
  monthlyCost: number;
  currency: string;
  renewalDate: Date | null;
  departments: string[];
}

export interface DashboardSummary {
  metrics: {
    subscriptions: DashboardMetric;
    monthlySpend: DashboardMetric;
    departments: DashboardMetric;
    users: DashboardMetric;
  };
  highlights: DashboardHighlight[];
  monthlySpendTrend: DashboardMoneyPoint[];
  statusMix: DashboardStatusPoint[];
  departmentSpend: DashboardMoneyPoint[];
  attentionQueue: DashboardAttentionItem[];
  recentSubscriptions: DashboardRecentSubscription[];
  generatedAt: Date;
}

export interface DashboardRepositoryContract {
  getSnapshot(): Promise<DashboardSnapshot>;
}

export interface DashboardServiceContract {
  getSummary(): Promise<DashboardSummary>;
}