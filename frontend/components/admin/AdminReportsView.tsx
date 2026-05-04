"use client";

import DownloadIcon from "@mui/icons-material/Download";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { listSubscriptions, type SubscriptionSummary } from "@/lib/api/subscriptions";
import { AdminShell } from "./AdminShell";

const ENDING_WINDOW_DAYS = 30;

function classifySubscriptions(all: SubscriptionSummary[]) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const ending: SubscriptionSummary[] = [];
  const ongoing: SubscriptionSummary[] = [];
  const ended: SubscriptionSummary[] = [];

  for (const s of all) {
    const expiryStr = s.expiresAt ?? s.renewalDate;

    if (!expiryStr) {
      // No expiry info — treat as ongoing if ACTIVE/TRIAL
      if (s.status === "ACTIVE" || s.status === "TRIAL") {
        ongoing.push(s);
      } else {
        ended.push(s);
      }
      continue;
    }

    const expiry = new Date(expiryStr);
    expiry.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      ended.push(s);
    } else if (diffDays <= ENDING_WINDOW_DAYS) {
      ending.push(s);
    } else {
      ongoing.push(s);
    }
  }

  ending.sort((a, b) => {
    const da = new Date(a.expiresAt ?? a.renewalDate ?? 0).getTime();
    const db = new Date(b.expiresAt ?? b.renewalDate ?? 0).getTime();
    return da - db;
  });

  ongoing.sort((a, b) => a.name.localeCompare(b.name));

  ended.sort((a, b) => {
    const da = new Date(a.expiresAt ?? a.renewalDate ?? 0).getTime();
    const db = new Date(b.expiresAt ?? b.renewalDate ?? 0).getTime();
    return db - da;
  });

  return { ending, ongoing, ended };
}

async function downloadPdf(title: string, rows: SubscriptionSummary[]) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);

  autoTable(doc, {
    startY: 32,
    head: [["Name", "Vendor", "Status", "Billing", "Amount", "Currency", "Renewal Date", "Expires At"]],
    body: rows.map((s) => [
      s.name,
      s.vendor,
      s.status,
      s.billingCycle,
      Number(s.amount).toFixed(2),
      s.currency,
      s.renewalDate ? new Date(s.renewalDate).toLocaleDateString() : "—",
      s.expiresAt ? new Date(s.expiresAt).toLocaleDateString() : "—"
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [79, 70, 229] }
  });

  doc.save(`${title.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface ReportCardProps {
  title: string;
  description: string;
  count: number;
  color: string;
  subscriptions: SubscriptionSummary[];
  isLoading: boolean;
}

function ReportCard({ title, description, count, color, subscriptions, isLoading }: ReportCardProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPdf(title, subscriptions);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderLeft: `4px solid ${color}` }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h2" sx={{ fontSize: "1.05rem", fontWeight: 800 }}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          </Box>
          {isLoading ? (
            <CircularProgress size={20} />
          ) : (
            <Typography variant="h1" sx={{ fontSize: "2.25rem", fontWeight: 800, color }}>
              {count}
            </Typography>
          )}
        </Stack>

        <Divider />

        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Typography variant="caption" color="text.secondary">
            {count === 0 ? "No subscriptions in this category" : `${count} subscription${count !== 1 ? "s" : ""} found`}
          </Typography>
          <Button
            variant="outlined"
            size="small"
            startIcon={downloading ? <CircularProgress size={14} /> : <DownloadIcon />}
            onClick={handleDownload}
            disabled={isLoading || count === 0 || downloading}
          >
            Download PDF
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function AdminReportsView() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setSubscriptions(await listSubscriptions());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load subscriptions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const { ending, ongoing, ended } = classifySubscriptions(subscriptions);

  return (
    <AdminShell
      title="Reports"
      subtitle="Download PDF reports of subscriptions by lifecycle stage"
    >
      <Stack spacing={3}>
        {error ? <Alert severity="error">{error}</Alert> : null}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: 2.5
          }}
        >
          <ReportCard
            title="Ending Soon"
            description={`Subscriptions expiring within the next ${ENDING_WINDOW_DAYS} days`}
            count={ending.length}
            color="#4f46e5"
            subscriptions={ending}
            isLoading={isLoading}
          />
          <ReportCard
            title="Currently Ongoing"
            description="Active or trial subscriptions with more than 30 days remaining"
            count={ongoing.length}
            color="#4338ca"
            subscriptions={ongoing}
            isLoading={isLoading}
          />
          <ReportCard
            title="Ended / Expired"
            description="Subscriptions that have already expired or been paused past their end date"
            count={ended.length}
            color="#312e81"
            subscriptions={ended}
            isLoading={isLoading}
          />
        </Box>
      </Stack>
    </AdminShell>
  );
}
