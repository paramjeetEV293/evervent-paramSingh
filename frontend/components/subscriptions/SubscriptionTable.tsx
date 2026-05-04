"use client";

import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import FilterListIcon from "@mui/icons-material/FilterList";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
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
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listSubscriptions, type BillingCycle, type SubscriptionStatus, type SubscriptionSummary } from "@/lib/api/subscriptions";

// ─── Column definitions ───────────────────────────────────────────────────────

type ColumnId = "name" | "vendor" | "status" | "billing" | "amount" | "currency" | "owner" | "startDate" | "renewal" | "expires" | "departments" | "created";

interface ColumnDef {
  id: ColumnId;
  label: string;
  align?: "left" | "right" | "center";
  defaultVisible: boolean;
}

const COLUMNS: ColumnDef[] = [
  { id: "name",        label: "Name",       defaultVisible: true  },
  { id: "vendor",      label: "Vendor",     defaultVisible: true  },
  { id: "status",      label: "Status",     defaultVisible: true  },
  { id: "billing",     label: "Billing",    defaultVisible: true  },
  { id: "amount",      label: "Amount",     align: "right", defaultVisible: true  },
  { id: "currency",    label: "Currency",   defaultVisible: false },
  { id: "owner",       label: "Owner",      defaultVisible: true  },
  { id: "startDate",   label: "Start Date", defaultVisible: false },
  { id: "renewal",     label: "Renewal",    defaultVisible: true  },
  { id: "expires",     label: "Expires",    defaultVisible: false },
  { id: "departments", label: "Depts",      defaultVisible: true  },
  { id: "created",     label: "Created",    defaultVisible: false },
];

const DEFAULT_VISIBLE = new Set<ColumnId>(
  COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)
);

// ─── Visual configs ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<SubscriptionStatus, { label: string; bg: string; text: string; dot: string; border: string }> = {
  TRIAL:   { label: "Trial",   bg: "#eef2ff", text: "#4338ca", dot: "#6366f1", border: "#c7ccef" },
  ACTIVE:  { label: "Active",  bg: "#eef2ff", text: "#4338ca", dot: "#6366f1", border: "#c7ccef" },
  PAUSED:  { label: "Paused",  bg: "#eef2ff", text: "#4338ca", dot: "#6366f1", border: "#c7ccef" },
  EXPIRED: { label: "Expired", bg: "#eef2ff", text: "#4338ca", dot: "#6366f1", border: "#c7ccef" },
};

const BILLING_CONFIG: Record<BillingCycle, { label: string; bg: string; text: string; border: string }> = {
  MONTHLY: { label: "Monthly", bg: "#f8fafc", text: "#475569", border: "#d8deea" },
  YEARLY:  { label: "Yearly",  bg: "#f8fafc", text: "#475569", border: "#d8deea" },
};

const VENDOR_PALETTE = [
  "#4f46e5", "#6366f1", "#4338ca", "#312e81", "#818cf8",
];

function vendorColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return VENDOR_PALETTE[Math.abs(h) % VENDOR_PALETTE.length];
}

function renewalInfo(dateStr: string | null | undefined): { color: string; bold: boolean } {
  if (!dateStr) return { color: "#94a3b8", bold: false };
  const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86_400_000);
  if (days < 0)  return { color: "#312e81", bold: true  };
  if (days < 14) return { color: "#4338ca", bold: true  };
  if (days < 30) return { color: "#4f46e5", bold: false };
  return { color: "#475569", bold: false };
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

// ─── Component ────────────────────────────────────────────────────────────────

export function SubscriptionTable() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [isLoading, setIsLoading]         = useState(true);
  const [error, setError]                 = useState<string | null>(null);

  // filters
  const [search, setSearch]               = useState("");
  const [filterStatus, setFilterStatus]   = useState<SubscriptionStatus | "ALL">("ALL");
  const [filterBilling, setFilterBilling] = useState<BillingCycle | "ALL">("ALL");

  // column visibility
  const [visibleCols, setVisibleCols]     = useState<Set<ColumnId>>(new Set(DEFAULT_VISIBLE));

  // column popover
  const [colAnchor, setColAnchor]         = useState<HTMLButtonElement | null>(null);
  const colBtnRef                         = useRef<HTMLButtonElement>(null);

  // ── data loading ────────────────────────────────────────────────────────────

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

  useEffect(() => { void loadSubscriptions(); }, [loadSubscriptions]);

  // ── derived data ────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscriptions.filter((s) => {
      if (filterStatus !== "ALL" && s.status !== filterStatus) return false;
      if (filterBilling !== "ALL" && s.billingCycle !== filterBilling) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.vendor.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [subscriptions, search, filterStatus, filterBilling]);

  const stats = useMemo(() => ({
    total:   subscriptions.length,
    active:  subscriptions.filter((s) => s.status === "ACTIVE").length,
    trial:   subscriptions.filter((s) => s.status === "TRIAL").length,
    paused:  subscriptions.filter((s) => s.status === "PAUSED").length,
    expired: subscriptions.filter((s) => s.status === "EXPIRED").length,
  }), [subscriptions]);

  const activeFilterCount = (filterStatus !== "ALL" ? 1 : 0) + (filterBilling !== "ALL" ? 1 : 0) + (search.trim() ? 1 : 0);
  const visibleColDefs    = COLUMNS.filter((c) => visibleCols.has(c.id));
  const colSpan           = visibleColDefs.length;

  // ── column toggle ───────────────────────────────────────────────────────────

  function toggleColumn(id: ColumnId) {
    setVisibleCols((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size === 1) return prev;
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  // ── cell renderer ───────────────────────────────────────────────────────────

  function renderCell(col: ColumnDef, s: SubscriptionSummary) {
    switch (col.id) {
      case "name":
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.3 }}>{s.name}</Typography>
            {s.description ? (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block", maxWidth: 220, mt: 0.25 }}>
                {s.description}
              </Typography>
            ) : null}
          </TableCell>
        );

      case "vendor":
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Avatar sx={{ width: 30, height: 30, fontSize: 12, fontWeight: 800, bgcolor: vendorColor(s.vendor), flexShrink: 0 }}>
                {s.vendor.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>{s.vendor}</Typography>
            </Stack>
          </TableCell>
        );

      case "status": {
        const cfg = STATUS_CONFIG[s.status];
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, px: 1.25, py: 0.4, borderRadius: 10, bgcolor: cfg.bg, border: `1px solid ${cfg.border}` }}>
              <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: cfg.dot, flexShrink: 0 }} />
              <Typography variant="caption" fontWeight={700} sx={{ color: cfg.text, lineHeight: 1 }}>{cfg.label}</Typography>
            </Box>
          </TableCell>
        );
      }

      case "billing": {
        const cfg = BILLING_CONFIG[s.billingCycle];
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Box sx={{ display: "inline-flex", alignItems: "center", px: 1.25, py: 0.4, borderRadius: 10, bgcolor: cfg.bg, border: `1px solid ${cfg.border}` }}>
              <Typography variant="caption" fontWeight={700} sx={{ color: cfg.text, lineHeight: 1 }}>{cfg.label}</Typography>
            </Box>
          </TableCell>
        );
      }

      case "amount":
        return (
          <TableCell key={col.id} align="right" sx={{ py: 1.5 }}>
            <Typography variant="body2" fontWeight={700} sx={{ color: "primary.main", letterSpacing: 0 }}>
              {formatCurrency(s.amount, s.currency)}
            </Typography>
          </TableCell>
        );

      case "currency":
        return <TableCell key={col.id} sx={{ py: 1.5 }}><Typography variant="body2">{s.currency}</Typography></TableCell>;

      case "owner":
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Typography variant="body2" noWrap sx={{ maxWidth: 160, color: "text.secondary" }}>{s.userId}</Typography>
          </TableCell>
        );

      case "startDate":
        return <TableCell key={col.id} sx={{ py: 1.5 }}><Typography variant="body2" color="text.secondary">{formatDate(s.startDate)}</Typography></TableCell>;

      case "renewal": {
        const { color, bold } = renewalInfo(s.renewalDate);
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Typography variant="body2" fontWeight={bold ? 700 : 400} sx={{ color }}>{formatDate(s.renewalDate)}</Typography>
          </TableCell>
        );
      }

      case "expires": {
        const { color } = renewalInfo(s.expiresAt);
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Typography variant="body2" sx={{ color }}>{formatDate(s.expiresAt)}</Typography>
          </TableCell>
        );
      }

      case "departments":
        return (
          <TableCell key={col.id} sx={{ py: 1.5 }}>
            <Chip
              label={s.departmentIds.length}
              size="small"
              sx={{
                height: 22, fontSize: 11, fontWeight: 700,
                bgcolor: s.departmentIds.length > 0 ? "action.selected" : "background.default",
                color:   s.departmentIds.length > 0 ? "primary.dark" : "text.disabled",
                border:  "none",
              }}
            />
          </TableCell>
        );

      case "created":
        return <TableCell key={col.id} sx={{ py: 1.5 }}><Typography variant="body2" color="text.secondary">{formatDate(s.createdAt)}</Typography></TableCell>;
    }
  }

  // ── render ──────────────────────────────────────────────────────────────────

  return (
    <Stack spacing={3}>

      {/* ── Hero header ── */}
      <Box
        sx={{
          background: "#312e81",
          borderRadius: 3,
          p: { xs: 3, sm: 4 },
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", top: -60, right: -60, width: 240, height: 240, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />
        <Box sx={{ position: "absolute", bottom: -80, right: 120, width: 180, height: 180, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.04)", pointerEvents: "none" }} />

        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} spacing={2} mb={3}>
          <Box>
            <Typography variant="h1" sx={{ color: "inherit", mb: 0.5, fontSize: { xs: "1.6rem", sm: "2rem" } }}>
              Subscriptions
            </Typography>
            <Typography sx={{ opacity: 0.7, fontSize: "0.9rem" }}>
              Track vendors, renewal timing, ownership, and department coverage.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexShrink={0}>
            <Tooltip title="Refresh">
              <span>
                <IconButton
                  aria-label="Refresh subscriptions"
                  onClick={loadSubscriptions}
                  disabled={isLoading}
                  sx={{ color: "rgba(255,255,255,0.8)", "&:hover": { bgcolor: "rgba(255,255,255,0.1)" } }}
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Button
              component={Link}
              href="/subscriptions/create"
              variant="contained"
              startIcon={<AddIcon />}
              sx={{ bgcolor: "background.paper", color: "primary.dark", "&:hover": { bgcolor: "action.selected" }, fontWeight: 700 }}
            >
              New subscription
            </Button>
          </Stack>
        </Stack>

        {/* Stats */}
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          {[
            { label: "Total",   value: stats.total,   bg: "rgba(255,255,255,0.15)", text: "white" },
            { label: "Active",  value: stats.active,  bg: "rgba(255,255,255,0.12)", text: "#e0e7ff" },
            { label: "Trial",   value: stats.trial,   bg: "rgba(255,255,255,0.12)", text: "#e0e7ff" },
            { label: "Paused",  value: stats.paused,  bg: "rgba(255,255,255,0.12)", text: "#e0e7ff" },
            { label: "Expired", value: stats.expired, bg: "rgba(255,255,255,0.12)", text: "#e0e7ff" },
          ].map((stat) => (
            <Box
              key={stat.label}
              sx={{
                px: 2, py: 1, borderRadius: 2,
                bgcolor: stat.bg,
                border: "1px solid rgba(255,255,255,0.12)",
                minWidth: 70, textAlign: "center",
              }}
            >
              <Typography sx={{ color: stat.text, fontSize: "1.35rem", fontWeight: 800, lineHeight: 1.1 }}>
                {isLoading ? "—" : stat.value}
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      {error ? <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert> : null}

      {/* ── Toolbar ── */}
      <Paper
        variant="outlined"
        sx={{
          p: 1.5,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <TextField
          placeholder="Search name or vendor…"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 180 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: "text.disabled" }} />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearch("")} edge="end" aria-label="Clear search">
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            },
          }}
        />

        <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} />

        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel id="toolbar-status-label">Status</InputLabel>
          <Select
            labelId="toolbar-status-label"
            label="Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as SubscriptionStatus | "ALL")}
          >
            <MenuItem value="ALL">All statuses</MenuItem>
            {(["ACTIVE", "TRIAL", "PAUSED", "EXPIRED"] as SubscriptionStatus[]).map((s) => (
              <MenuItem key={s} value={s}>{STATUS_CONFIG[s].label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="toolbar-billing-label">Billing</InputLabel>
          <Select
            labelId="toolbar-billing-label"
            label="Billing"
            value={filterBilling}
            onChange={(e) => setFilterBilling(e.target.value as BillingCycle | "ALL")}
          >
            <MenuItem value="ALL">All cycles</MenuItem>
            <MenuItem value="MONTHLY">Monthly</MenuItem>
            <MenuItem value="YEARLY">Yearly</MenuItem>
          </Select>
        </FormControl>

        {activeFilterCount > 0 && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<ClearIcon fontSize="small" />}
            onClick={() => { setSearch(""); setFilterStatus("ALL"); setFilterBilling("ALL"); }}
            sx={{ whiteSpace: "nowrap", borderColor: "divider" }}
          >
            Clear ({activeFilterCount})
          </Button>
        )}

        <Box sx={{ ml: "auto" }}>
          <Tooltip title="Toggle columns">
            <IconButton ref={colBtnRef} aria-label="Toggle columns" onClick={() => setColAnchor(colBtnRef.current)} size="small">
              <ViewColumnIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* ── Column visibility popover ── */}
      <Popover
        open={Boolean(colAnchor)}
        anchorEl={colAnchor}
        onClose={() => setColAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { p: 2, width: 220, borderRadius: 2 } } }}
      >
        <Typography variant="subtitle2" fontWeight={700} mb={1}>Visible columns</Typography>
        <Divider sx={{ mb: 1 }} />
        <Stack>
          {COLUMNS.map((col) => (
            <FormControlLabel
              key={col.id}
              control={<Checkbox size="small" checked={visibleCols.has(col.id)} onChange={() => toggleColumn(col.id)} />}
              label={<Typography variant="body2">{col.label}</Typography>}
              sx={{ mx: 0 }}
            />
          ))}
        </Stack>
        <Divider sx={{ mt: 1, mb: 1 }} />
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => setVisibleCols(new Set(COLUMNS.map((c) => c.id)))}>Show all</Button>
          <Button size="small" onClick={() => setVisibleCols(new Set(DEFAULT_VISIBLE))}>Reset</Button>
        </Stack>
      </Popover>

      {/* ── Active filter chips ── */}
      {activeFilterCount > 0 && (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          {search.trim() && (
            <Chip size="small" label={`"${search.trim()}"`} onDelete={() => setSearch("")} sx={{ bgcolor: "background.default", fontWeight: 600 }} />
          )}
          {filterStatus !== "ALL" && (
            <Chip
              size="small"
              label={`Status: ${STATUS_CONFIG[filterStatus].label}`}
              onDelete={() => setFilterStatus("ALL")}
              sx={{ bgcolor: STATUS_CONFIG[filterStatus].bg, color: STATUS_CONFIG[filterStatus].text, border: `1px solid ${STATUS_CONFIG[filterStatus].border}`, fontWeight: 600 }}
            />
          )}
          {filterBilling !== "ALL" && (
            <Chip
              size="small"
              label={`Billing: ${BILLING_CONFIG[filterBilling].label}`}
              onDelete={() => setFilterBilling("ALL")}
              sx={{ bgcolor: BILLING_CONFIG[filterBilling].bg, color: BILLING_CONFIG[filterBilling].text, border: `1px solid ${BILLING_CONFIG[filterBilling].border}`, fontWeight: 600 }}
            />
          )}
          <Typography variant="caption" color="text.secondary">
            {filtered.length} of {subscriptions.length} shown
          </Typography>
        </Stack>
      )}

      {/* ── Table ── */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          borderRadius: 2,
          minHeight: 320,
          borderColor: "divider",
          overflow: "hidden",
          boxShadow: "0 1px 3px rgba(49,46,129,0.08), 0 1px 2px rgba(49,46,129,0.04)",
        }}
      >
        <Table sx={{ minWidth: 700 }} aria-label="Subscriptions table">
          <TableHead>
            <TableRow
              sx={{
                background: "#312e81",
                "& .MuiTableCell-head": {
                  color: "rgba(255,255,255,0.82)",
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  borderBottom: "none",
                  py: 1.75,
                  whiteSpace: "nowrap",
                },
              }}
            >
              {visibleColDefs.map((col) => (
                <TableCell key={col.id} align={col.align}>{col.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={colSpan} align="center" sx={{ height: 240, border: "none" }}>
                  <CircularProgress size={28} sx={{ color: "primary.main" }} />
                </TableCell>
              </TableRow>
            ) : null}

            {!isLoading && !error && filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colSpan} align="center" sx={{ height: 240, border: "none" }}>
                  <Stack spacing={2} alignItems="center">
                    {subscriptions.length === 0 ? (
                      <>
                        <Typography variant="h2" color="text.secondary">No subscriptions yet</Typography>
                        <Button component={Link} href="/subscriptions/create" variant="contained" startIcon={<AddIcon />}>
                          New subscription
                        </Button>
                      </>
                    ) : (
                      <>
                        <Typography variant="h2" color="text.secondary">No results match your filters</Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => { setSearch(""); setFilterStatus("ALL"); setFilterBilling("ALL"); }}
                        >
                          Clear filters
                        </Button>
                      </>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ) : null}

            {!isLoading && !error
              ? filtered.map((subscription, idx) => (
                  <TableRow
                    key={subscription.id}
                    sx={{
                      bgcolor: idx % 2 === 0 ? "background.paper" : "background.default",
                      transition: "background-color 0.15s",
                      "&:hover": {
                        bgcolor: "action.hover",
                        "& td": { borderColor: "divider" },
                      },
                      "& td": { borderColor: "divider", fontSize: "0.875rem" },
                    }}
                  >
                    {visibleColDefs.map((col) => renderCell(col, subscription))}
                  </TableRow>
                ))
              : null}
          </TableBody>
        </Table>
      </TableContainer>

      {!isLoading && !error && filtered.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "right", pr: 0.5 }}>
          Showing {filtered.length} subscription{filtered.length !== 1 ? "s" : ""}
        </Typography>
      )}
    </Stack>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}