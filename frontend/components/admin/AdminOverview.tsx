"use client";

import ApartmentIcon from "@mui/icons-material/Apartment";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import RefreshIcon from "@mui/icons-material/Refresh";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "./AdminShell";
import { getDashboardSummary, type DashboardSummary } from "@/lib/api/dashboard";
import { getToken } from "@/lib/auth/tokenStorage";

export function AdminOverview() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setSummary(await getDashboardSummary(token));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load dashboard summary");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);
  const maxDepartmentSpend = Math.max(...(summary?.departmentSpend.map((point) => point.value) ?? [0]), 1);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Live subscription operations, spend, renewals, and department usage."
      action={<Button variant="outlined" startIcon={<RefreshIcon />} onClick={loadSummary} disabled={isLoading}>Refresh</Button>}
    >
      <Stack spacing={2.5}>
        {error ? <Alert severity="error">{error}</Alert> : null}

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
          <MetricCard metric={summary?.metrics.subscriptions} isLoading={isLoading} icon={<SubscriptionsIcon />} color="#4f46e5" />
          <MetricCard metric={summary?.metrics.monthlySpend} isLoading={isLoading} icon={<TrendingUpIcon />} color="#4338ca" />
          <MetricCard metric={summary?.metrics.departments} isLoading={isLoading} icon={<ApartmentIcon />} color="#312e81" />
          <MetricCard metric={summary?.metrics.users} isLoading={isLoading} icon={<PeopleAltIcon />} color="#6366f1" />
        </Box>

        <Paper sx={heroPanelSx}>
          <Stack direction={{ xs: "column", lg: "row" }} spacing={2.5} alignItems={{ lg: "stretch" }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2.5 }}>
                <Box>
                  <Typography variant="h2">Operations snapshot</Typography>
                  <Typography color="text.secondary" variant="body2">Live health, spend, and renewal work from your subscription database.</Typography>
                </Box>
                <Chip label={summary ? `Live ${formatTime(summary.generatedAt)}` : "Live"} size="small" color="primary" sx={{ fontWeight: 800, alignSelf: { xs: "flex-start", sm: "center" } }} />
              </Stack>
              {isLoading ? (
                <Skeleton variant="rounded" height={154} sx={{ borderRadius: 2 }} />
              ) : (
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" }, gap: 1.5 }}>
                  {(summary?.highlights ?? []).map((highlight) => (
                    <HighlightCard key={highlight.label} label={highlight.label} value={highlight.value} helper={highlight.helper} tone={highlight.tone} />
                  ))}
                </Box>
              )}
            </Box>

            <Box sx={{ width: { xs: "100%", lg: 360 }, flex: "0 0 auto" }}>
              <Typography variant="h2" sx={{ mb: 1.5 }}>Status mix</Typography>
              {isLoading ? (
                <Skeleton variant="rounded" height={154} sx={{ borderRadius: 2 }} />
              ) : (
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1.25 }}>
                  {(summary?.statusMix ?? []).map((point) => <StatusTile key={point.label} label={point.label} value={point.value} color={point.color} />)}
                </Box>
              )}
            </Box>
          </Stack>
        </Paper>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) minmax(340px, 0.86fr)" }, gap: 2 }}>
          <Paper sx={panelSx}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2.25 }}>
              <Box>
                <Typography variant="h2">Department spend</Typography>
                <Typography color="text.secondary" variant="body2">Allocated monthly spend by linked department</Typography>
              </Box>
              <Chip label="Live" size="small" variant="outlined" />
            </Stack>
            {isLoading ? <ChartSkeleton /> : (
              <Stack spacing={1.5}>
                {(summary?.departmentSpend ?? []).length > 0 ? summary?.departmentSpend.map((point, index) => (
                  <DepartmentSpendRow key={point.label} rank={index + 1} label={point.label} value={point.value} formattedValue={point.formattedValue} maxValue={maxDepartmentSpend} />
                )) : <EmptyPanel message="No department spend yet" />}
              </Stack>
            )}
          </Paper>

          <Paper sx={panelSx}>
            <Typography variant="h2">Attention queue</Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2.25 }}>Work that needs admin review</Typography>
            <Stack spacing={1.5}>
              {isLoading ? Array.from({ length: 3 }, (_value, index) => <Skeleton key={index} variant="rounded" height={62} sx={{ borderRadius: 2 }} />) : summary?.attentionQueue.map((item) => (
                <AttentionCard key={item.label} label={item.label} count={item.count} percent={item.percent} color={item.color} />
              ))}
            </Stack>
          </Paper>
        </Box>

        <Paper sx={panelSx}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
            <Box>
              <Typography variant="h2">Recent subscriptions</Typography>
              <Typography color="text.secondary" variant="body2">Latest vendor records from the database</Typography>
            </Box>
          </Stack>
          {isLoading ? <Skeleton variant="rounded" height={210} /> : (
            <Table size="small" aria-label="Recent subscriptions">
              <TableHead>
                <TableRow>
                  <TableCell>Subscription</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Departments</TableCell>
                  <TableCell>Renewal</TableCell>
                  <TableCell align="right">Monthly cost</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(summary?.recentSubscriptions ?? []).map((subscription) => (
                  <TableRow key={subscription.id} hover>
                    <TableCell>
                      <Typography fontWeight={800}>{subscription.name}</Typography>
                      <Typography color="text.secondary" variant="body2">{subscription.vendor}</Typography>
                    </TableCell>
                    <TableCell><StatusChip status={subscription.status} /></TableCell>
                    <TableCell>{subscription.departments.length > 0 ? subscription.departments.join(", ") : "Unassigned"}</TableCell>
                    <TableCell>{subscription.renewalDate ? formatDate(subscription.renewalDate) : "No renewal"}</TableCell>
                    <TableCell align="right">{formatCurrency(subscription.monthlyCost, subscription.currency)}</TableCell>
                  </TableRow>
                ))}
                {summary?.recentSubscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ height: 120 }}>
                      <Typography color="text.secondary">No subscriptions yet</Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          )}
        </Paper>
      </Stack>
    </AdminShell>
  );
}

interface MetricCardProps {
  metric?: {
    label: string;
    value: string;
    trend: string;
  };
  isLoading: boolean;
  icon: React.ReactNode;
  color: string;
}

function MetricCard({ metric, isLoading, icon, color }: MetricCardProps) {
  return (
    <Paper sx={{ p: 2, borderRadius: 4, minHeight: 118, border: "1px solid", borderColor: "divider", background: "background.paper", boxShadow: "0 18px 45px rgba(49, 46, 129, 0.08)" }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box sx={{ width: 46, height: 46, borderRadius: 3, display: "grid", placeItems: "center", color: "white", bgcolor: color, flex: "0 0 auto", boxShadow: `0 12px 26px ${color}40` }}>
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          {isLoading ? (
            <Stack spacing={0.6} sx={{ minWidth: 150 }}>
              <Skeleton width={110} />
              <Skeleton width={72} height={34} />
              <Skeleton width={130} />
            </Stack>
          ) : (
            <>
              <Typography color="text.secondary" variant="body2">{metric?.label}</Typography>
              <Typography variant="h1" sx={{ fontSize: "1.55rem", lineHeight: 1.15 }}>{metric?.value}</Typography>
              <Typography color="primary.main" variant="caption" fontWeight={800} noWrap>{metric?.trend}</Typography>
            </>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}

const heroPanelSx = {
  p: { xs: 2.25, md: 3 },
  borderRadius: 4,
  border: "1px solid",
  borderColor: "divider",
  background: "#ffffff",
  boxShadow: "0 24px 60px rgba(49, 46, 129, 0.09)",
  overflow: "hidden"
};

const panelSx = {
  p: { xs: 2, md: 2.5 },
  borderRadius: 4,
  border: "1px solid",
  borderColor: "divider",
  background: "#ffffff",
  boxShadow: "0 18px 45px rgba(49, 46, 129, 0.08)",
  overflow: "hidden"
};

function ChartSkeleton() {
  return (
    <Box sx={{ minHeight: 220 }}>
      <Stack spacing={1.5}>
        {Array.from({ length: 4 }, (_value, index) => <Skeleton key={index} variant="rounded" height={48} sx={{ borderRadius: 2 }} />)}
      </Stack>
    </Box>
  );
}

function EmptyPanel({ message }: { message: string }) {
  return (
    <Box sx={{ height: 280, display: "grid", placeItems: "center" }}>
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}

function StatusChip({ status }: { status: string }) {
  const color = status === "ACTIVE" ? "success" : status === "EXPIRED" ? "error" : status === "PAUSED" ? "warning" : "primary";

  return <Chip label={status} size="small" color={color} />;
}

interface HighlightCardProps {
  label: string;
  value: string;
  helper: string;
  tone: string;
}

function HighlightCard({ label, value, helper, tone }: HighlightCardProps) {
  return (
    <Box sx={{ p: 2, borderRadius: 3, border: "1px solid", borderColor: "divider", bgcolor: "background.paper", boxShadow: "0 12px 28px rgba(49, 46, 129, 0.05)" }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: tone }} />
        <Typography color="text.secondary" variant="body2" fontWeight={800}>{label}</Typography>
      </Stack>
      <Typography fontWeight={900} sx={{ fontSize: "1.65rem", lineHeight: 1.1 }}>{value}</Typography>
      <Typography color="text.secondary" variant="caption" fontWeight={700}>{helper}</Typography>
    </Box>
  );
}

interface StatusTileProps {
  label: string;
  value: number;
  color: string;
}

function StatusTile({ label, value, color }: StatusTileProps) {
  return (
    <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 1.5, bgcolor: "background.paper", boxShadow: "0 10px 24px rgba(49, 46, 129, 0.05)" }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
        <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: color }} />
        <Typography variant="caption" color="text.secondary" fontWeight={700}>{label}</Typography>
      </Stack>
      <Typography fontWeight={900} sx={{ fontSize: "1.45rem", lineHeight: 1 }}>{value}</Typography>
    </Box>
  );
}

interface DepartmentSpendRowProps {
  rank: number;
  label: string;
  value: number;
  formattedValue: string;
  maxValue: number;
}

function DepartmentSpendRow({ rank, label, value, formattedValue, maxValue }: DepartmentSpendRowProps) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "background.default", border: "1px solid", borderColor: "divider" }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        <Box sx={{ width: 30, height: 30, borderRadius: 2, bgcolor: "action.selected", color: "primary.dark", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 13 }}>{rank}</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight={850}>{label}</Typography>
          <Typography variant="caption" color="text.secondary">Monthly allocation</Typography>
        </Box>
        <Typography fontWeight={900}>{formattedValue}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={Math.round((value / maxValue) * 100)} sx={{ height: 8, borderRadius: 999, bgcolor: "action.selected", "& .MuiLinearProgress-bar": { bgcolor: "primary.main", borderRadius: 999 } }} />
    </Box>
  );
}

interface AttentionCardProps {
  label: string;
  count: number;
  percent: number;
  color: string;
}

function AttentionCard({ label, count, percent, color }: AttentionCardProps) {
  return (
    <Box sx={{ p: 1.65, borderRadius: 3, bgcolor: "background.default", border: "1px solid", borderColor: "divider" }}>
      <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ mb: 1 }}>
        <Box>
          <Typography fontWeight={850}>{label}</Typography>
          <Typography variant="caption" color="text.secondary">Needs review</Typography>
        </Box>
        <Chip label={`${count} item${count === 1 ? "" : "s"}`} size="small" sx={{ bgcolor: "action.selected", color: "primary.dark", fontWeight: 900 }} />
      </Stack>
      <LinearProgress variant="determinate" value={percent} sx={{ height: 8, borderRadius: 999, bgcolor: "action.selected", "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 999 } }} />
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB").format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}