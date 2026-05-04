"use client";

import { Box, Paper, Stack, Typography } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "./AdminShell";
import { GenericDataTable, type GenericTableColumn } from "@/components/common/GenericDataTable";
import { listSubscriptions, type SubscriptionStatus, type SubscriptionSummary } from "@/lib/api/subscriptions";

const RENEWAL_WINDOW_DAYS = 30;

const STATUS_STYLES: Record<SubscriptionStatus, { bg: string; color: string }> = {
  ACTIVE: { bg: "#eef2ff", color: "#4338ca" },
  TRIAL: { bg: "#eef2ff", color: "#4338ca" },
  PAUSED: { bg: "#eef2ff", color: "#4338ca" },
  EXPIRED: { bg: "#eef2ff", color: "#4338ca" }
};

export function RenewalsView() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRenewals = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await listSubscriptions();
      setSubscriptions(
        data
          .filter((subscription) => subscription.renewalDate && getDaysUntilRenewal(subscription.renewalDate) <= RENEWAL_WINDOW_DAYS)
          .sort((left, right) => getDaysUntilRenewal(left.renewalDate!) - getDaysUntilRenewal(right.renewalDate!))
      );
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load subscriptions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRenewals();
  }, [loadRenewals]);

  const critical = subscriptions.filter((subscription) => getDaysUntilRenewal(subscription.renewalDate!) <= 7).length;
  const columns = useMemo<GenericTableColumn<SubscriptionSummary>[]>(() => [
    {
      id: "name",
      label: "Name",
      minWidth: 260,
      getValue: (subscription) => subscription.name,
      getSearchValue: (subscription) => `${subscription.name} ${subscription.vendor} ${subscription.description ?? ""}`,
      render: (subscription) => (
        <Box>
          <Typography fontWeight={800} variant="body2">{subscription.name}</Typography>
          {subscription.description ? <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block", maxWidth: 260 }}>{subscription.description}</Typography> : null}
        </Box>
      )
    },
    {
      id: "vendor",
      label: "Vendor",
      minWidth: 160,
      getValue: (subscription) => subscription.vendor,
      render: (subscription) => <Typography variant="body2">{subscription.vendor}</Typography>
    },
    {
      id: "status",
      label: "Status",
      minWidth: 140,
      filterOptions: [
        { label: "Active", value: "ACTIVE" },
        { label: "Trial", value: "TRIAL" },
        { label: "Paused", value: "PAUSED" },
        { label: "Expired", value: "EXPIRED" }
      ],
      getValue: (subscription) => subscription.status,
      getFilterValue: (subscription) => subscription.status,
      render: (subscription) => {
        const status = STATUS_STYLES[subscription.status];

        return (
          <Box sx={{ display: "inline-block", px: 1.5, py: 0.35, borderRadius: 10, bgcolor: status.bg }}>
            <Typography sx={{ fontSize: 12, fontWeight: 800, color: status.color, lineHeight: 1.6 }}>{formatTitleCase(subscription.status)}</Typography>
          </Box>
        );
      }
    },
    {
      id: "billingCycle",
      label: "Billing",
      minWidth: 130,
      filterOptions: [
        { label: "Monthly", value: "MONTHLY" },
        { label: "Yearly", value: "YEARLY" }
      ],
      getValue: (subscription) => subscription.billingCycle,
      getFilterValue: (subscription) => subscription.billingCycle,
      render: (subscription) => (
        <Box sx={{ display: "inline-block", px: 1.5, py: 0.35, borderRadius: 10, bgcolor: "#f8fafc" }}>
          <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#475569", lineHeight: 1.6 }}>{formatTitleCase(subscription.billingCycle)}</Typography>
        </Box>
      )
    },
    {
      id: "amount",
      label: "Amount",
      align: "right",
      minWidth: 140,
      getValue: (subscription) => Number(subscription.amount),
      render: (subscription) => <Typography variant="body2" fontWeight={800}>{formatCurrency(subscription.amount, subscription.currency)}</Typography>
    },
    {
      id: "renewalDate",
      label: "Renewal Date",
      minWidth: 160,
      getValue: (subscription) => subscription.renewalDate ? new Date(subscription.renewalDate) : null,
      render: (subscription) => <Typography variant="body2">{subscription.renewalDate ? formatDate(subscription.renewalDate) : "No renewal"}</Typography>
    },
    {
      id: "daysLeft",
      label: "Days Left",
      minWidth: 140,
      getValue: (subscription) => subscription.renewalDate ? getDaysUntilRenewal(subscription.renewalDate) : Number.MAX_SAFE_INTEGER,
      render: (subscription) => subscription.renewalDate ? <DaysBadge days={getDaysUntilRenewal(subscription.renewalDate)} /> : <Typography color="text.secondary">-</Typography>
    }
  ], []);

  return (
    <AdminShell title="Renewals" subtitle={`Subscriptions renewing within the next ${RENEWAL_WINDOW_DAYS} days`}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          {[
            { label: "Upcoming (30d)", value: subscriptions.length, color: "#4f46e5", light: "#eef2ff" },
            { label: "Critical (7d)", value: critical, color: "#312e81", light: "#eef2ff" }
          ].map((stat) => (
            <Paper key={stat.label} variant="outlined" sx={{ px: 2.5, py: 1.5, borderRadius: 2, minWidth: 150, borderLeft: `4px solid ${stat.color}`, bgcolor: stat.light }}>
              <Typography sx={{ fontSize: "1.65rem", fontWeight: 800, color: stat.color, lineHeight: 1.1 }}>{isLoading ? "-" : stat.value}</Typography>
              <Typography variant="caption" sx={{ color: stat.color, fontWeight: 700 }}>{stat.label}</Typography>
            </Paper>
          ))}
        </Stack>

        <GenericDataTable
          columns={columns}
          data={subscriptions}
          getRowId={(subscription) => subscription.id}
          isLoading={isLoading}
          error={error}
          emptyMessage="No upcoming renewals"
          searchPlaceholder="Search..."
          initialSort={{ columnId: "daysLeft", direction: "asc" }}
          minTableWidth={1040}
          onRefresh={loadRenewals}
          tableLabel="Renewals table"
          filterHelperText={`Use filters to review subscriptions renewing within the next ${RENEWAL_WINDOW_DAYS} days by status or billing cycle.`}
        />
      </Stack>
    </AdminShell>
  );
}

function getDaysUntilRenewal(renewalDate: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const renewal = new Date(renewalDate);
  renewal.setHours(0, 0, 0, 0);

  return Math.ceil((renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function DaysBadge({ days }: { days: number }) {
  let bg = "#f8fafc";
  let color = "#475569";
  let label = `${days}d`;

  if (days < 0) {
    bg = "#eef2ff";
    color = "#312e81";
    label = "Overdue";
  } else if (days === 0) {
    bg = "#eef2ff";
    color = "#312e81";
    label = "Today";
  } else if (days <= 7) {
    bg = "#eef2ff";
    color = "#312e81";
  } else if (days <= 14) {
    bg = "#eef2ff";
    color = "#4338ca";
  }

  return (
    <Box sx={{ display: "inline-block", px: 1.5, py: 0.35, borderRadius: 10, bgcolor: bg }}>
      <Typography sx={{ fontSize: 12, fontWeight: 800, color, lineHeight: 1.6 }}>{label}</Typography>
    </Box>
  );
}

function formatCurrency(value: number | string, currency: string) {
  const amount = Number(value);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: amount >= 1000 ? 0 : 2
  }).format(amount);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatTitleCase(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}
