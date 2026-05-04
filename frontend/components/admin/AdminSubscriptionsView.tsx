"use client";

import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Button,
  Chip,
  Typography
} from "@mui/material";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "./AdminShell";
import { GenericDataTable, type GenericTableColumn } from "@/components/common/GenericDataTable";
import { listSubscriptions, type BillingCycle, type SubscriptionStatus, type SubscriptionSummary } from "@/lib/api/subscriptions";

const statusColors: Record<SubscriptionStatus, "primary" | "success" | "warning" | "error"> = {
  TRIAL: "primary",
  ACTIVE: "success",
  PAUSED: "warning",
  EXPIRED: "error"
};

const statusFilterOptions = ["ACTIVE", "TRIAL", "PAUSED", "EXPIRED"].map((status) => ({
  label: status,
  value: status
}));

const billingFilterOptions = ["MONTHLY", "YEARLY"].map((billingCycle) => ({
  label: billingCycle,
  value: billingCycle
}));

export function AdminSubscriptionsView() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSubscriptions = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setSubscriptions(await listSubscriptions());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load subscriptions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSubscriptions();
  }, [loadSubscriptions]);

  const columns = useMemo<GenericTableColumn<SubscriptionSummary>[]>(() => [
    {
      id: "name",
      label: "Name",
      minWidth: 260,
      getValue: (subscription) => subscription.name,
      getSearchValue: (subscription) => `${subscription.name} ${subscription.description ?? ""}`,
      render: (subscription) => (
        <>
          <Typography fontWeight={900}>{subscription.name}</Typography>
          {subscription.description ? <Typography color="text.secondary" variant="body2" noWrap maxWidth={360}>{subscription.description}</Typography> : null}
        </>
      )
    },
    {
      id: "vendor",
      label: "Vendor",
      getValue: (subscription) => subscription.vendor,
      render: (subscription) => subscription.vendor
    },
    {
      id: "status",
      label: "Status",
      filterOptions: statusFilterOptions,
      getValue: (subscription) => subscription.status,
      getFilterValue: (subscription) => subscription.status,
      render: (subscription) => <Chip label={subscription.status} size="small" color={statusColors[subscription.status]} sx={{ fontWeight: 800 }} />
    },
    {
      id: "billingCycle",
      label: "Billing",
      filterOptions: billingFilterOptions,
      getValue: (subscription) => subscription.billingCycle,
      getFilterValue: (subscription) => subscription.billingCycle,
      render: (subscription) => <Chip label={subscription.billingCycle} size="small" variant="outlined" />
    },
    {
      id: "amount",
      label: "Amount",
      align: "right",
      getValue: (subscription) => Number(subscription.amount),
      getSearchValue: (subscription) => `${subscription.currency} ${subscription.amount}`,
      render: (subscription) => <Typography fontWeight={800}>{formatCurrency(subscription.amount, subscription.currency)}</Typography>
    },
    {
      id: "renewalDate",
      label: "Renewal",
      getValue: (subscription) => subscription.renewalDate ? new Date(subscription.renewalDate).getTime() : Number.MAX_SAFE_INTEGER,
      render: (subscription) => formatDate(subscription.renewalDate)
    },
    {
      id: "departments",
      label: "Departments",
      align: "center",
      getValue: (subscription) => subscription.departmentIds.length,
      render: (subscription) => <Chip label={subscription.departmentIds.length} size="small" variant="outlined" />
    },
    {
      id: "owner",
      label: "Owner",
      minWidth: 220,
      defaultVisible: true,
      getValue: (subscription) => subscription.userId,
      render: (subscription) => <Typography variant="body2" color="text.secondary" noWrap maxWidth={220}>{subscription.userId}</Typography>
    },
    {
      id: "createdAt",
      label: "Created",
      defaultVisible: false,
      getValue: (subscription) => new Date(subscription.createdAt).getTime(),
      render: (subscription) => formatDate(subscription.createdAt)
    }
  ], []);

  return (
    <AdminShell title="Subscriptions" subtitle="Review vendor tools, billing cycles, owners, and renewal health" action={<Button component={Link} href="/admin/subscriptions/create" variant="contained" startIcon={<AddIcon />}>Add subscription</Button>}>
      {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
      <GenericDataTable
        columns={columns}
        data={subscriptions}
        getRowId={(subscription) => subscription.id}
        isLoading={isLoading}
        error={null}
        emptyMessage="No subscriptions match this view"
        searchPlaceholder="Search subscriptions, vendors, descriptions, or currency"
        initialSort={{ columnId: "name", direction: "asc" }}
        minTableWidth={1180}
        onRefresh={loadSubscriptions}
        tableLabel="Admin subscriptions table"
      />
    </AdminShell>
  );
}

function formatDate(value: string | null) {
  if (!value) {
    return "No renewal";
  }

  return new Intl.DateTimeFormat("en-GB").format(new Date(value));
}

function formatCurrency(value: number | string, currency: string) {
  const amount = Number(value);
  const fractionDigits = amount >= 1000 ? 0 : 2;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(amount);
}