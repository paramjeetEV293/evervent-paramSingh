"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import GroupsIcon from "@mui/icons-material/Groups";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SaveIcon from "@mui/icons-material/Save";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { listDepartments, type AdminDepartment } from "@/lib/api/departments";
import { createSubscription } from "@/lib/api/subscriptions";
import { getStoredUser, getToken } from "@/lib/auth/tokenStorage";
import {
  initialSubscriptionFormValues,
  toCreateSubscriptionPayload,
  validateSubscriptionForm,
  type SubscriptionFormErrors,
  type SubscriptionFormValues
} from "@/lib/validation/subscriptionForm";

interface SubscriptionFormProps {
  redirectTo?: string;
  backHref?: string;
  showHeader?: boolean;
}

const STATUS_OPTIONS = [
  { value: "TRIAL", label: "Trial", icon: <HourglassEmptyIcon fontSize="small" /> },
  { value: "ACTIVE", label: "Active", icon: <CheckCircleOutlineIcon fontSize="small" /> },
  { value: "PAUSED", label: "Paused", icon: <PauseCircleOutlineIcon fontSize="small" /> },
  { value: "EXPIRED", label: "Expired", icon: <AutorenewIcon fontSize="small" /> }
] as const;

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "CAD", "AUD", "JPY", "SGD", "AED"];

function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
      <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main", color: "primary.contrastText" }}>{icon}</Avatar>
      <Box>
        <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>{title}</Typography>
        {subtitle ? <Typography variant="caption" color="text.secondary">{subtitle}</Typography> : null}
      </Box>
    </Stack>
  );
}

export function SubscriptionForm({ redirectTo = "/subscriptions", backHref = "/subscriptions", showHeader = true }: SubscriptionFormProps = {}) {
  const router = useRouter();
  const [values, setValues] = useState<SubscriptionFormValues>(initialSubscriptionFormValues);
  const [errors, setErrors] = useState<SubscriptionFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState<AdminDepartment[]>([]);
  const [selectedDeptIds, setSelectedDeptIds] = useState<string[]>([]);
  const [ownerName, setOwnerName] = useState<string>("");

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setValues((prev) => ({ ...prev, userId: user.id }));
      setOwnerName(user.name);
    }
    const token = getToken();
    if (token) {
      listDepartments(token).then(setDepartments).catch(() => {});
    }
  }, []);

  const set = (field: keyof SubscriptionFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleDeptChange = (ids: string[]) => {
    setSelectedDeptIds(ids);
    setValues((prev) => ({ ...prev, departmentIds: ids.join(",") }));
    setErrors((prev) => ({ ...prev, departmentIds: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateSubscriptionForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await createSubscription(toCreateSubscriptionPayload(values));
      router.push(redirectTo);
      router.refresh();
    } catch (requestError) {
      setSubmitError(requestError instanceof Error ? requestError.message : "Unable to create subscription");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {/* Header */}
      {showHeader && (
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 4 }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", md: "2rem" } }}>Add Subscription</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>Fill in the details below to track a new vendor subscription.</Typography>
          </Box>
          <Button component={Link} href={backHref} startIcon={<ArrowBackIcon />} variant="outlined" sx={{ flexShrink: 0 }}>
            Back
          </Button>
        </Stack>
      )}

      {submitError ? <Alert severity="error" sx={{ mb: 3 }}>{submitError}</Alert> : null}

      <Grid container spacing={3}>
        {/* Left column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>

            {/* Section 1 — Basic Info */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<InfoOutlinedIcon fontSize="small" />} title="Basic Information" subtitle="Name, vendor, and a short description" />
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Subscription name"
                    value={values.name}
                    onChange={(e) => set("name", e.target.value)}
                    error={Boolean(errors.name)}
                    helperText={errors.name}
                    placeholder="e.g. GitHub Enterprise"
                    fullWidth
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Vendor"
                    value={values.vendor}
                    onChange={(e) => set("vendor", e.target.value)}
                    error={Boolean(errors.vendor)}
                    helperText={errors.vendor}
                    placeholder="e.g. GitHub"
                    fullWidth
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Description"
                    value={values.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="What is this subscription used for?"
                    fullWidth
                    multiline
                    minRows={3}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Section 2 — Status */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<CheckCircleOutlineIcon fontSize="small" />} title="Status" subtitle="Current lifecycle state of the subscription" />
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                {STATUS_OPTIONS.map((opt) => {
                  const active = values.status === opt.value;
                  return (
                    <Box
                      key={opt.value}
                      onClick={() => set("status", opt.value)}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        px: 2,
                        py: 1.25,
                        borderRadius: 2,
                        border: "2px solid",
                        borderColor: active ? "primary.main" : "divider",
                        bgcolor: active ? "action.selected" : "background.paper",
                        cursor: "pointer",
                        userSelect: "none",
                        transition: "all 0.15s",
                        "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" }
                      }}
                    >
                      <Box sx={{ color: active ? "primary.main" : "text.secondary", display: "flex" }}>{opt.icon}</Box>
                      <Typography fontWeight={active ? 700 : 500} sx={{ color: active ? "primary.main" : "text.secondary", fontSize: 14 }}>{opt.label}</Typography>
                    </Box>
                  );
                })}
              </Stack>
            </Paper>

            {/* Section 3 — Billing */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<CurrencyRupeeIcon fontSize="small" />} title="Billing Details" subtitle="Cost, currency, and billing frequency" />
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Billing cycle</Typography>
                  <ToggleButtonGroup
                    value={values.billingCycle}
                    exclusive
                    onChange={(_e, val) => { if (val) set("billingCycle", val); }}
                    size="medium"
                    sx={{ "& .MuiToggleButton-root": { px: 3, py: 1, fontWeight: 600 } }}
                  >
                    <ToggleButton value="MONTHLY">Monthly</ToggleButton>
                    <ToggleButton value="YEARLY">Yearly</ToggleButton>
                  </ToggleButtonGroup>
                </Grid>
                <Grid size={{ xs: 12, sm: 7 }}>
                  <TextField
                    label="Amount"
                    type="number"
                    value={values.amount}
                    onChange={(e) => set("amount", e.target.value)}
                    error={Boolean(errors.amount)}
                    helperText={errors.amount}
                    fullWidth
                    required
                    inputProps={{ min: 0, step: "0.01" }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><CurrencyRupeeIcon fontSize="small" sx={{ color: "text.secondary" }} /></InputAdornment>
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 5 }}>
                  <FormControl fullWidth>
                    <InputLabel>Currency</InputLabel>
                    <Select
                      label="Currency"
                      value={values.currency}
                      onChange={(e) => set("currency", e.target.value)}
                      error={Boolean(errors.currency)}
                    >
                      {CURRENCIES.map((c) => (
                        <MenuItem key={c} value={c}>{c}</MenuItem>
                      ))}
                    </Select>
                    {errors.currency ? <FormHelperText error>{errors.currency}</FormHelperText> : null}
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>

            {/* Section 4 — Dates */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<CalendarMonthIcon fontSize="small" />} title="Dates" subtitle="Start, renewal, and expiry dates" />
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    label="Start date"
                    type="date"
                    value={values.startDate}
                    onChange={(e) => set("startDate", e.target.value)}
                    error={Boolean(errors.startDate)}
                    helperText={errors.startDate}
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    label="Renewal date"
                    type="date"
                    value={values.renewalDate}
                    onChange={(e) => set("renewalDate", e.target.value)}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    label="Expires at"
                    type="date"
                    value={values.expiresAt}
                    onChange={(e) => set("expiresAt", e.target.value)}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Paper>

          </Stack>
        </Grid>

        {/* Right sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3} sx={{ position: { lg: "sticky" }, top: { lg: 24 } }}>

            {/* Owner card */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<PersonOutlineIcon fontSize="small" />} title="Owner" subtitle="Assigned to the logged-in user" />
              {ownerName ? (
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, bgcolor: "action.selected", borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main", fontSize: 15 }}>{ownerName.charAt(0)}</Avatar>
                  <Box>
                    <Typography fontWeight={700} fontSize={14}>{ownerName}</Typography>
                    <Typography variant="caption" color="text.secondary">Subscription owner</Typography>
                  </Box>
                </Stack>
              ) : (
                <Alert severity="warning" sx={{ fontSize: 13 }}>No user session found. Please log in again.</Alert>
              )}
              {errors.userId ? <FormHelperText error sx={{ mt: 1 }}>{errors.userId}</FormHelperText> : null}
            </Paper>

            {/* Departments */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <SectionHeader icon={<GroupsIcon fontSize="small" />} title="Departments" subtitle="Assign to one or more departments" />
              {departments.length === 0 ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">Loading departments…</Typography>
                </Stack>
              ) : (
                <FormControl fullWidth error={Boolean(errors.departmentIds)}>
                  <InputLabel>Departments</InputLabel>
                  <Select
                    multiple
                    value={selectedDeptIds}
                    onChange={(e) => handleDeptChange(e.target.value as string[])}
                    input={<OutlinedInput label="Departments" />}
                    renderValue={(selected) => (
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {(selected as string[]).map((id) => {
                          const dept = departments.find((d) => d.id === id);
                          return <Chip key={id} label={dept?.name ?? id} size="small" />;
                        })}
                      </Stack>
                    )}
                  >
                    {departments.map((dept) => (
                      <MenuItem key={dept.id} value={dept.id}>
                        <Checkbox checked={selectedDeptIds.includes(dept.id)} size="small" />
                        <ListItemText primary={dept.name} secondary={dept.description} />
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.departmentIds ? <FormHelperText>{errors.departmentIds}</FormHelperText> : null}
                </FormControl>
              )}
            </Paper>

            {/* Summary card */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, bgcolor: "background.default" }}>
              <SectionHeader icon={<BusinessCenterIcon fontSize="small" />} title="Summary" />
              <Stack spacing={1}>
                {[
                  { label: "Name", value: values.name || "—" },
                  { label: "Vendor", value: values.vendor || "—" },
                  { label: "Amount", value: values.amount ? formatCurrency(Number(values.amount), values.currency) : "—" },
                  { label: "Cycle", value: values.billingCycle === "MONTHLY" ? "Monthly" : "Yearly" },
                  { label: "Status", value: STATUS_OPTIONS.find((s) => s.value === values.status)?.label ?? "—" }
                ].map(({ label, value }) => (
                  <Stack key={label} direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>{label}</Typography>
                    <Typography variant="caption" fontWeight={700} sx={{ maxWidth: 140, textAlign: "right", wordBreak: "break-word" }}>{value}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

          </Stack>
        </Grid>

        {/* Footer actions */}
        <Grid size={{ xs: 12 }}>
          <Divider sx={{ mb: 2 }} />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="flex-end">
            <Button component={Link} href={backHref} variant="outlined" size="large" sx={{ minWidth: 120 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={isSubmitting} size="large" sx={{ minWidth: 180 }}>
              {isSubmitting ? "Saving…" : "Save Subscription"}
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: value >= 1000 ? 0 : 2
  }).format(value);
}