import type { BillingCycle, CreateSubscriptionPayload, SubscriptionStatus } from "@/lib/api/subscriptions";

export interface SubscriptionFormValues {
  name: string;
  vendor: string;
  description: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: string;
  currency: string;
  startDate: string;
  renewalDate: string;
  expiresAt: string;
  userId: string;
  departmentIds: string;
}

export type SubscriptionFormErrors = Partial<Record<keyof SubscriptionFormValues, string>>;

export const initialSubscriptionFormValues: SubscriptionFormValues = {
  name: "",
  vendor: "",
  description: "",
  status: "TRIAL",
  billingCycle: "MONTHLY",
  amount: "",
  currency: "INR",
  startDate: "",
  renewalDate: "",
  expiresAt: "",
  userId: "",
  departmentIds: ""
};

export function validateSubscriptionForm(values: SubscriptionFormValues): SubscriptionFormErrors {
  const errors: SubscriptionFormErrors = {};
  const amount = Number(values.amount);

  if (!values.name.trim()) {
    errors.name = "Name is required";
  }

  if (!values.vendor.trim()) {
    errors.vendor = "Vendor is required";
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Amount must be greater than zero";
  }

  if (!/^[A-Za-z]{3}$/.test(values.currency.trim())) {
    errors.currency = "Use a 3-letter currency code";
  }

  if (!values.startDate) {
    errors.startDate = "Start date is required";
  }

  if (!isUuid(values.userId)) {
    errors.userId = "Enter a valid owner user ID";
  }

  const departmentIds = parseDepartmentIds(values.departmentIds);
  const hasInvalidDepartment = departmentIds.some((departmentId) => !isUuid(departmentId));

  if (hasInvalidDepartment) {
    errors.departmentIds = "Department IDs must be valid UUIDs";
  }

  if (new Set(departmentIds).size !== departmentIds.length) {
    errors.departmentIds = "Department IDs must be unique";
  }

  return errors;
}

export function toCreateSubscriptionPayload(values: SubscriptionFormValues): CreateSubscriptionPayload {
  return {
    name: values.name.trim(),
    vendor: values.vendor.trim(),
    description: values.description.trim() || undefined,
    status: values.status,
    billingCycle: values.billingCycle,
    amount: Number(values.amount),
    currency: values.currency.trim().toUpperCase(),
    startDate: values.startDate,
    renewalDate: values.renewalDate || null,
    expiresAt: values.expiresAt || null,
    userId: values.userId.trim(),
    departmentIds: parseDepartmentIds(values.departmentIds)
  };
}

function parseDepartmentIds(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
}