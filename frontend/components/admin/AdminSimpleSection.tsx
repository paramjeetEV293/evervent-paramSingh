import { Box, Chip, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import { AdminShell } from "./AdminShell";

interface AdminSimpleSectionProps {
  title: string;
  subtitle: string;
  metrics: Array<{ label: string; value: string; progress: number }>;
}

export function AdminSimpleSection({ title, subtitle, metrics }: AdminSimpleSectionProps) {
  return (
    <AdminShell title={title} subtitle={subtitle}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
        {metrics.map((metric) => (
          <Paper key={metric.label} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Stack spacing={2}>
              <Chip label={metric.label} size="small" sx={{ alignSelf: "flex-start", fontWeight: 800 }} />
              <Typography variant="h1">{metric.value}</Typography>
              <LinearProgress variant="determinate" value={metric.progress} sx={{ height: 9, borderRadius: 999 }} />
            </Stack>
          </Paper>
        ))}
      </Box>
    </AdminShell>
  );
}