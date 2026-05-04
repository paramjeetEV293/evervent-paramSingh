import { Box } from "@mui/material";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubscriptionForm } from "@/components/subscriptions/SubscriptionForm";

export default function AdminCreateSubscriptionPage() {
  return (
    <AdminShell title="Add subscription" subtitle="Capture vendor, owner, department, and renewal details.">
      <Box sx={{ width: "100%" }}>
        <SubscriptionForm redirectTo="/admin/subscriptions" backHref="/admin/subscriptions" showHeader={false} />
      </Box>
    </AdminShell>
  );
}
