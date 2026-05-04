import { apiRequest, createAuthHeaders } from "./client";
import type { SubscriptionStatus } from "./subscriptions";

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
  renewalDate: string | null;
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
  generatedAt: string;
}

export function getDashboardSummary(token: string) {
  return apiRequest<DashboardSummary>("/dashboard/summary", {
    headers: createAuthHeaders(token),
    cache: "no-store"
  });
}